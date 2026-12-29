import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import https from "node:https";
import { businessName, directives, readJsonLd, runAudit, tidyPhone } from "../lib/audit/checks.ts";
import { decode } from "../lib/audit/fetch.ts";

type Reply = { status?: number; body?: string; type?: string };
/** Runs the real audit against a made-up site, without touching the network. */
async function audit(answer: (path: string, agent: string) => Reply) {
  const server = http.createServer((q, r) => { const a = q.headers["x-plain"] ? { status: 301 } : answer(q.url!, String(q.headers["user-agent"])); r.writeHead(a.status ?? 200, { "content-type": a.type ?? "text/html", ...(q.headers["x-plain"] ? { location: `https://site.test${q.url}` } : {}) }).end(a.body ?? ""); });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const port = (server.address() as { port: number }).port, real = http.get.bind(http), was = [http.get, https.get];
  const send = (plain: boolean) => ((url: URL, o: http.RequestOptions, cb: (r: http.IncomingMessage) => void) => real({ host: "127.0.0.1", port, path: url.pathname + url.search, headers: { ...o.headers, ...(plain || url.hostname.startsWith("www.") ? { "x-plain": "1" } : {}) } }, cb)) as never;
  https.get = send(false); http.get = send(true);
  try { const { report } = await runAudit(new URL("https://site.test/"), () => {}); return Object.fromEntries(report.checks.map((c) => [c.id, c])); }
  finally { http.get = was[0] as typeof http.get; https.get = was[1] as typeof https.get; server.close(); }
}
const words = "We look after family homes near the sea and answer the phone ourselves every day. ".repeat(25);
const page = (body: string, head = "") => `<html lang="en"><head><title>Sea homes in Limassol | Site</title>${head}</head><body><main>${body}</main></body></html>`;

test("robots directives are read one by one", () => {
  assert.deepEqual(directives("index, max-image-preview:none"), ["index", "max-image-preview:none"]);
  assert.deepEqual(directives("otherbot: noindex", "googlebot: noindex"), ["noindex"]);
});
test("JSON-LD that Google forgives is not called broken", () => {
  assert.deepEqual(readJsonLd('/*<![CDATA[*/{"a":"line\nbreak"}/*]]>*/'), { a: "line break" });
  assert.throws(() => readJsonLd('{"a":}'));
});
test("old Greek encodings are read as Greek", () => {
  assert.equal(decode(Buffer.from([0xca, 0xfd, 0xf0, 0xf1, 0xef, 0xf2]), "text/html; charset=windows-1253"), "Κύπρος");
});
test("things that are on the page are never reported as missing", async () => {
  const c = await audit((path) => path === "/" ? { body: page(`<h1><img src="/l.png" alt="Sea homes"></h1><p>${words}</p><button>How much does a home cost?</button><button>Where are you based?</button><div class="faq-item">Do you help with visas?</div><div itemscope itemtype="https://schema.org/RealEstateAgent"><span itemprop="name">Site</span></div><a href="tel:+442071234567">Call</a><a href="/cdn-cgi/l/email-protection">Email</a><address>1 High Street</address><a href="https://www.facebook.com/sitehomes">Facebook</a>`) }
    : path === "/wp-sitemap.xml" ? { type: "application/xml", body: "<s:urlset xmlns:s='x'><s:url><s:loc>https://site.test/</s:loc></s:url></s:urlset>" } : { status: 404 });
  for (const id of ["h1", "questions", "schema", "contact", "sitemap", "depth", "render", "broken", "noindex"]) assert.equal(c[id].status, "pass", `${id}: ${c[id].title}. ${c[id].evidence}`);
  assert.match(c.sameas.title, /linked, but not in structured data/);
});
test("a busy server is not reported as a fault", async () => {
  let n = 0;
  const c = await audit((path, agent) => path === "/" ? { body: page(`<h1>Homes</h1><p>${words}</p><a href="/a">a</a>`), status: /access test/.test(agent) && ++n <= 8 ? 429 : 200 } : { status: 503 });
  for (const id of ["door", "sitemap", "bots", "broken", "soft404"]) assert.ok(c[id].status === "pass" || !c[id].weight, `${id}: ${c[id].title}`);
});
test("a short page is not blamed on JavaScript, and an app shell is", async () => {
  const short = await audit((p) => p === "/" ? { body: page("<h1>Homes</h1><p>We sell homes near the sea in the old town, and we have done so as a family for a long time. Call us and we will show you around on any day.</p>", '<script src="/a.js"></script>') } : { status: 404 });
  assert.equal(short.render.status, "pass"); assert.notEqual(short.depth.status, "pass");
  const app = await audit((p) => p === "/" ? { body: '<html><head><title>App</title><script src="/a.js"></script></head><body><div id="root"></div></body></html>' } : { status: 404 });
  assert.notEqual(app.render.status, "pass"); assert.equal(app.h1.weight, 0); assert.equal(app.contact.weight, 0);
});
test("a security check is never audited as if it were the site", async () => {
  await assert.rejects(audit(() => ({ body: "<title>Just a moment...</title>" })), /security check/);
});
test("the ready-made business code never guesses", () => {
  for (const raw of ["+357) 25 324 215", "0035725324215", "25-324215", "https://wa.me/+35725324215"]) assert.equal(tidyPhone(raw), "+357 25 324215", raw);
  assert.equal(tidyPhone("https://api.whatsapp.com/send"), ""); assert.equal(tidyPhone("+70009991"), "");
  assert.equal(businessName("casaoliva.cy", ["Home", "casaoliva.cy"]), "");
  assert.equal(businessName("www.gcrentalscyprus.com", ["Rent A Car Limassol - Car Rental Cyprus", "GC Car Rentals"]), "GC Car Rentals");
  assert.equal(businessName("viebleuvillas.com", ["Book Direct & Save 10%", "Vie Bleu Villas Protaras"]), "Vie Bleu Villas Protaras");
});
