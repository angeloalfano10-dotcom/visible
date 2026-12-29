import { CATEGORIES, type CategoryId, type Check, type Status } from "./types.ts";

export const VALUE: Record<Status, number> = { pass: 1, warn: 0.5, fail: 0 };
/** How much each category counts towards the total. Speed counts least: we time the server, not a phone. */
export const SHARE: Record<CategoryId, number> = { access: 20, indexing: 15, content: 17, structure: 13, answers: 13, trust: 13, speed: 9 };

/** Scores the checks. `fixed` holds ids to treat as passed, which is how the report shows what a repair is worth. */
export function rate(checks: Check[], fixed: ReadonlySet<string> = new Set()) {
  const value = (c: Check) => (fixed.has(c.id) ? 1 : VALUE[c.status]);
  const exact = CATEGORIES.map(({ id }) => {
    const mine = checks.filter((c) => c.category === id), total = mine.reduce((n, c) => n + c.weight, 0);
    return { id, score: total ? (mine.reduce((n, c) => n + c.weight * value(c), 0) / total) * 100 : 100 };
  });
  let score = Math.round(exact.reduce((n, c) => n + Math.round(c.score) * SHARE[c.id], 0) / 100);
  // A page that is shut out of search cannot score well however tidy the rest is.
  if (checks.some((c) => c.id === "noindex" && c.status === "fail" && !fixed.has(c.id))) score = Math.min(score, 25);
  return { score, categories: exact.map((c) => ({ id: c.id, score: Math.round(c.score) })) };
}
/** Points this one repair adds to the total, to one decimal. */
export function gain(checks: Check[], c: Check) {
  const total = checks.filter((x) => x.category === c.category).reduce((n, x) => n + x.weight, 0);
  return total ? Math.round(((SHARE[c.category] * c.weight * (1 - VALUE[c.status])) / total) * 10) / 10 : 0;
}
/** Every problem that costs points, worth the most first. */
export const repairs = (checks: Check[]) => checks.filter((c) => c.status !== "pass" && c.weight).map((c) => ({ c, worth: gain(checks, c) })).sort((a, b) => b.worth - a.worth);
