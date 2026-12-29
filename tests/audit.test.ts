import test from "node:test";
import assert from "node:assert/strict";
import { isPublicAddress, normaliseUrl } from "../lib/audit/fetch.ts";
import { isAllowed, parseRobots } from "../lib/audit/robots.ts";
import { readAiReply } from "../lib/audit/ai.ts";
import { score } from "../lib/audit/checks.ts";

test("private, loopback and wrapped addresses are refused", () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "169.254.169.254", "192.168.1.1", "172.20.0.1", "0.0.0.0", "100.64.1.1", "::1", "::ffff:127.0.0.1", "::ffff:7f00:1", "fd00::1", "fe80::1", "64:ff9b::7f00:1", "2002:7f00:1::"])
    assert.equal(isPublicAddress(ip), false, ip);
  for (const ip of ["1.1.1.1", "8.8.8.8", "2606:4700:4700::1111"]) assert.equal(isPublicAddress(ip), true, ip);
});
test("typed addresses are normalised or refused", () => {
  assert.equal(normaliseUrl(" example.com ").href, "https://example.com/");
  assert.equal(normaliseUrl("http://example.com/a#b").href, "http://example.com/a");
  for (const bad of ["", "localhost", "http://localhost:3000", "http://127.0.0.1", "http://2130706433", "http://0x7f.1", "http://[::1]/", "ftp://example.com", "https://example.com:8080", "https://a:b@example.com", "javascript:alert(1)", "printer.local", "not a url"])
    assert.throws(() => normaliseUrl(bad), bad);
});
test("robots rules follow RFC 9309", () => {
  const r = parseRobots("User-agent: *\nDisallow: /private\n\nUser-agent: GPTBot\nUser-agent: PerplexityBot\nDisallow: /\nAllow: /open\nSitemap: https://e.com/s.xml");
  assert.equal(isAllowed(r, "Googlebot", "/"), true);
  assert.equal(isAllowed(r, "Googlebot", "/private/x"), false);
  assert.equal(isAllowed(r, "PerplexityBot", "/"), false);
  assert.equal(isAllowed(r, "GPTBot", "/open/a"), true);
  assert.deepEqual(r.sitemaps, ["https://e.com/s.xml"]);
  assert.equal(isAllowed(parseRobots("User-agent: *\nDisallow:"), "Bingbot", "/"), true);
  assert.equal(isAllowed(parseRobots("User-agent: *\nDisallow: /*.php$"), "Bingbot", "/a.php"), false);
  assert.equal(isAllowed(parseRobots("User-agent: *\nDisallow: /*.php$"), "Bingbot", "/a.php?x"), true);
});
test("AI replies are cleaned, and useless ones rejected", () => {
  const ok = readAiReply('```json\n{"verdict":"Good \u2014 mostly.","priorities":[{"title":"A","why":"b","how":"c","effort":"Huge"}],"schema":"not json"}\n```');
  assert.equal(ok.verdict, "Good, mostly.");
  assert.equal(ok.priorities[0].effort, "Medium");
  assert.equal(ok.schema, "");
  assert.throws(() => readAiReply("Sorry, no."));
  assert.throws(() => readAiReply('{"verdict":"x"}'));
});
test("a noindex page is capped", () => {
  const r = score({} as never, [{ id: "noindex", category: "access", title: "", status: "fail", weight: 1, evidence: "" }, ...["access", "indexing", "content", "structure", "answers", "trust", "speed"].map((c) => ({ id: c, category: c as never, title: "", status: "pass" as const, weight: 3 as const, evidence: "" }))], {} as never);
  assert.equal(r.score, 25);
});

test("a picked fix raises the score by what the report says it is worth", async () => {
  const { gain, rate } = await import("../lib/audit/score.ts");
  const checks = ["access", "indexing", "content", "structure", "answers", "trust", "speed"].flatMap((c, i) => [
    { id: `${c}1`, category: c as never, title: "", status: i % 2 ? "fail" as const : "warn" as const, weight: 3 as const, evidence: "" },
    { id: `${c}2`, category: c as never, title: "", status: "pass" as const, weight: 1 as const, evidence: "" }]);
  const now = rate(checks).score;
  assert.equal(rate(checks, new Set(checks.map((c) => c.id))).score, 100);
  for (const c of checks) assert.ok(Math.abs(rate(checks, new Set([c.id])).score - now - gain(checks, c)) <= 1.2);
});

test("the locked report gives away three fixes and nothing else", async () => {
  const { lock, FREE } = await import("../lib/audit/lock.ts");
  const { readFileSync } = await import("node:fs");
  const all = JSON.parse(readFileSync(new URL("../lib/audit/example.json", import.meta.url), "utf8"));
  const full = all.find((e: { type: string }) => e.type === "report").report, out = all.map(lock).filter(Boolean), sent = JSON.stringify(out);
  const open = out.find((e: { type: string }) => e.type === "report").report;
  assert.equal(open.score, full.score);
  const bad = full.checks.filter((c: { status: string }) => c.status !== "pass"), kept = open.checks.filter((c: { title: string }) => c.title);
  assert.equal(kept.length, FREE);
  for (const c of bad) if (!kept.some((k: { id: string }) => k.id === c.id)) assert.ok(!sent.includes(JSON.stringify(c.title).slice(1, -1)), c.title);
  assert.ok(!out.some((e: { type: string }) => e.type.startsWith("ai")));
  assert.equal(open.facts.bots.length + open.tech.pages.length + open.tech.passages.length, 0);
});
