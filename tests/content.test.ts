import test from "node:test";
import assert from "node:assert/strict";
import { cyprus, guides, homeFaqs, sectors, services } from "../lib/content.ts";

const slugs = new Set(services.map((s) => s.slug));
test("every internal link points at a real service", () => {
  for (const l of [...services.flatMap((s) => s.related), ...sectors.flatMap((s) => s.services), ...guides.flatMap((g) => g.links)]) assert.ok(slugs.has(l), l);
});
test("titles and descriptions fit a search result and are unique", () => {
  const pages = [...services, ...sectors, ...guides, cyprus];
  for (const p of pages) {
    assert.ok(p.title.length + " | Visible".length <= 65, `${p.title} (${p.title.length})`);
    assert.ok(p.description.length >= 110 && p.description.length <= 160, `${p.slug}: ${p.description.length}`);
  }
  assert.equal(new Set(pages.map((p) => p.title)).size, pages.length);
  assert.equal(new Set(pages.map((p) => p.description)).size, pages.length);
});
test("copy keeps to the brand's verbal rules", () => {
  const all = JSON.stringify([services, sectors, guides, homeFaqs, cyprus]);
  assert.doesNotMatch(all, /[\u2014\u2013]|skyrocket|ninja|guru|secret sauce|seamless|synergy|leverage/i);
});
