import { repairs } from "./score.ts";
import { CATEGORIES, type AuditEvent, type Report } from "./types.ts";

/** How many repairs a visitor reads for free. The rest is for people who write to us. */
export const FREE = 3;
/** AUDIT_OPEN=1 shows everything on the page again, the AI strategy included. */
export const isOpen = () => process.env.AUDIT_OPEN === "1";

/** What the public may see of one event. It runs on the server, so nothing that is hidden ever reaches the browser. */
export function lock(e: AuditEvent): AuditEvent | null {
  if (e.type === "ai" || e.type === "ai-start" || e.type === "ai-off") return null;
  if (e.type === "found") return e.status === "pass" ? e : { ...e, text: `${CATEGORIES.find((c) => c.id === e.category)!.name}: problem found`, evidence: "" };
  if (e.type !== "report") return e;
  const free = new Set(repairs(e.report.checks).slice(0, FREE).map((r) => r.c.id));
  const { url, finalUrl, host } = e.report.facts;
  const report: Report = {
    ...e.report, locked: true,
    facts: { url, finalUrl, host, title: "", description: "", h1: [], h2: [], words: 0, lang: "", schemaTypes: [], ttfb: 0, htmlKb: 0, pagesRead: [], bots: [] },
    tech: { response: [], hops: [], outline: [], passages: [], entity: [], pages: [], broken: [], linksTested: 0 },
    // The score still needs the status and weight of every check. "noindex" keeps its name because it caps the score.
    checks: e.report.checks.map((c, i) => free.has(c.id) ? c : { id: c.id === "noindex" ? c.id : `locked-${i}`, category: c.category, status: c.status, weight: c.weight, title: "", evidence: "" }),
  };
  return { type: "report", report };
}
