/**
 * Writes lib/audit/example.json: the report shown for example.com, so the design can be seen without a live audit or an AI call.
 * It runs the real checks against the small made-up website below. Run again after changing the checks: node scripts/example-audit.mjs
 */
import http from "node:http";
import https from "node:https";
import { writeFileSync } from "node:fs";

const nav = `<header><a href="/">Example Villas</a><nav><a href="/villas">Villas</a><a href="/about">About us</a><a href="/contact">Contact</a><a href="/offers">Offers</a></nav></header>`;
const foot = `<footer><p>Example Villas, Limassol, Cyprus. Email: hello@example.com</p></footer>`;
const page = (title, desc, body, extra = "") => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>${desc ? `<meta name="description" content="${desc}">` : ""}${extra}<script src="/slider.js"></script><script src="/booking.js"></script></head><body>${nav}<main>${body}</main>${foot}</body></html>`;
const PAGES = {
  "/": page("Home | Example Villas", "", `<h1>Welcome to paradise</h1><p>Example Villas rents 14 private villas in Limassol, Cyprus. Every villa has a pool and sleeps between 4 and 10 guests.</p><img src="/pool.jpg"><img src="/sea.jpg"><h2>Our villas</h2><p>Choose from family homes near the beach and quiet houses in the hills. We clean every villa before you arrive and meet you at the door with the keys.</p><h4>Why guests come back</h4><p>We are a small team and we answer the phone ourselves. Guests tell us they like the short walk to the sea and the large kitchens.</p><img src="/kitchen.jpg" alt="Kitchen with a long table"><h2>Book your stay</h2><p>Send us your dates and we will tell you which villas are free. We reply on the same day.</p><a href="/villas">See all villas</a>`, `<link rel="canonical" href="https://example.com/"><meta property="og:title" content="Example Villas"><script type="application/ld+json">{"@context":"https://schema.org","@type":"LodgingBusiness","name":"Example Villas","url":"https://example.com/"}</script>`),
  "/villas": page("Villas | Example Villas", "Fourteen private villas with pools in Limassol, Cyprus.", `<h1>Villas</h1><p>All villas have a private pool, air conditioning and parking. The nearest is 300 metres from the beach.</p><h2>Sea view villas</h2><p>Six villas look over the bay. They sleep up to 10 guests.</p><h2>Family villas</h2><p>Eight villas have a garden and a fenced pool. They sleep up to 8 guests.</p>`),
  "/about": page("Home | Example Villas", "", `<h1>About us</h1><p>We are a family business in Limassol. We look after every villa ourselves, from the garden to the keys.</p>`),
  "/contact": page("Contact | Example Villas", "Send us your dates.", `<h1>Contact</h1><p>Send us your dates by email at hello@example.com and we will reply on the same day.</p>`),
};
const site = http.createServer((q, r) => {
  const path = q.url.split("?")[0], html = PAGES[path];
  setTimeout(() => {
    if (q.headers["x-plain"]) return r.writeHead(301, { location: `https://example.com${q.url}` }).end();
    if (/GPTBot/i.test(q.headers["user-agent"]) ) return r.writeHead(403).end();
    if (path === "/robots.txt") return r.writeHead(200, { "content-type": "text/plain" }).end("User-agent: *\nDisallow: /admin\n\nUser-agent: GPTBot\nDisallow: /\n\nSitemap: https://example.com/sitemap.xml\n");
    if (path === "/sitemap.xml") return r.writeHead(200, { "content-type": "application/xml" }).end(`<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(PAGES).map((p) => `<url><loc>https://example.com${p}</loc></url>`).join("")}</urlset>`);
    r.writeHead(html ? 200 : 404, { "content-type": "text/html; charset=utf-8", server: "nginx" }).end(html ?? "<h1>Not found</h1>");
  }, 640);
});
await new Promise((ok) => site.listen(0, "127.0.0.1", ok));
const real = http.get.bind(http), port = site.address().port;
const send = (plain) => (url, o, cb) => { if (!/(^|\.)example\.com$/.test(url.hostname)) throw new Error(`unexpected host ${url.hostname}`); return real({ host: "127.0.0.1", port, path: url.pathname + url.search, headers: { ...o.headers, ...(plain || url.hostname.startsWith("www.") ? { "x-plain": "1" } : {}) } }, cb); };
https.get = send(false); http.get = send(true);

const { runAudit } = await import("../lib/audit/checks.ts");
const events = [];
const { report } = await runAudit(new URL("https://example.com/"), (e) => events.push(e));
report.example = true;
const ai = {
  verdict: "Example Villas has a real offer and hides it. Your home page never says what a villa costs, and ChatGPT's crawler is shut out completely.",
  machineView: "Example Villas rents 14 private villas in Limassol, Cyprus, each with a pool, for 4 to 10 guests. I cannot say what a night costs, which area each villa is in, or how guests rate them.",
  missingFacts: ["The price of a night in each season", "The area and address of each villa", "The minimum stay", "Guest reviews and ratings", "The cancellation terms"],
  priorities: [
    { title: "Let ChatGPT's crawler in", why: "Your robots.txt file and your server both turn GPTBot away.", how: "Remove the GPTBot block from robots.txt, then ask your host to allow it through the firewall.", effort: "Low" },
    { title: "Rewrite the home page title", why: "\"Home\" tells nobody what you rent or where.", how: "Use the title below, and give the About page a title of its own.", effort: "Low" },
    { title: "Give every villa its own page", why: "People search for a pool, an area and a group size. One page cannot answer all of that.", how: "Make 14 pages. Each one needs a price per season, the distance to the beach, the number of guests and photos.", effort: "High" },
    { title: "Publish your prices", why: "It is the first thing guests ask, and no page answers it.", how: "Add a table with low, middle and high season prices to each villa page.", effort: "Medium" },
    { title: "Add a phone number and address", why: "Guests and search engines both use them to check that a business is real.", how: "Put them in the footer and in your structured data, written the same way everywhere.", effort: "Low" },
  ],
  questions: [
    { question: "How much is a villa in Limassol per night?", covered: false, page: "/prices" }, { question: "Which villas in Limassol have a private pool?", covered: true, page: "/villas" },
    { question: "Which villas are close to the beach?", covered: true, page: "/villas" }, { question: "What is the best area in Limassol for families?", covered: false, page: "/guides/family-areas" },
    { question: "Can I cancel a villa booking?", covered: false, page: "/booking-terms" }, { question: "Is there a villa for 10 people in Limassol?", covered: true, page: "/villas" },
  ],
  rewrites: [
    { field: "Title tag", before: "Home | Example Villas", after: "Private Villas with Pools in Limassol | Example Villas", reason: "It names the offer and the place, which is what people type." },
    { field: "Meta description", before: "Missing", after: "Rent one of 14 private villas in Limassol, Cyprus. Every villa has a pool and sleeps 4 to 10 guests. Send your dates and get a reply the same day.", reason: "Google often shows this text under your title." },
    { field: "H1", before: "Welcome to paradise", after: "Private villas with pools in Limassol", reason: "It says what you rent, in the words guests use." },
  ],
  plan: [
    { window: "Days 1 to 30", actions: ["Let GPTBot in", "Fix titles and descriptions on all pages", "Add the phone number and address"] },
    { window: "Days 31 to 60", actions: ["Publish prices for every season", "Build the first five villa pages", "Repair the broken Offers link"] },
    { window: "Days 61 to 90", actions: ["Build the other nine villa pages", "Ask past guests for reviews", "Write a guide to family areas"] },
  ],
  schema: JSON.stringify({ "@context": "https://schema.org", "@type": "LodgingBusiness", name: "Example Villas", url: "https://example.com/", email: "hello@example.com", address: { "@type": "PostalAddress", addressLocality: "Limassol", addressCountry: "CY" } }, null, 2),
};
writeFileSync(new URL("../lib/audit/example.json", import.meta.url), JSON.stringify([...events, { type: "report", report }, { type: "ai-start" }, { type: "ai", ai }, { type: "done" }]));
console.log(report.score, JSON.stringify(report.categories.map((c) => `${c.id} ${c.score}`)), "checks", report.checks.length, "events", events.length);
for (const c of report.checks.filter((c) => c.status !== "pass")) console.log(c.status, c.weight, c.title, "|", c.evidence.slice(0, 90));
process.exit(0);
