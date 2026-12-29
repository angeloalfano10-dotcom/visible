import { repairs } from "./score.ts";
import { CATEGORIES, type AiReport, type Report } from "./types.ts";

/** The full audit as plain text, for the email that reaches us after an enquiry. */
export function letter(r: Report, ai?: AiReport) {
  const list = repairs(r.checks), part = (t: string, lines: string[]) => (lines.length ? `\n${t.toUpperCase()}\n${lines.join("\n")}\n` : "");
  return [
    `${r.facts.finalUrl}\nScore: ${r.score}/100\n${r.categories.map((c) => `${CATEGORIES.find((x) => x.id === c.id)!.name} ${c.score}`).join(", ")}\n`,
    part(`${list.length} things to fix, biggest first`, list.map(({ c, worth }, i) => `\n${i + 1}. ${c.title} (+${worth})\n   Found: ${c.evidence}${c.why ? `\n   Why: ${c.why}` : ""}${c.fix ? `\n   Fix: ${c.fix}` : ""}`)),
    part("AI crawlers", r.facts.bots.map((b) => `${b.name}: robots.txt ${b.allowed ? "allows" : "blocks"}, server ${b.http === null ? "gave no answer" : `answered ${b.http}`}`)),
    part("Pages", r.tech.pages.map((p) => `${p.path}: HTTP ${p.status}, ${p.words} words, ${p.ttfb} ms`)),
    part("Broken links", r.tech.broken.map((b) => `${b.path} (${b.status})`)),
    ai ? part("AI strategy", [ai.verdict, "", ...ai.priorities.map((p, i) => `${i + 1}. ${p.title} (${p.effort} effort)\n   ${p.why}\n   ${p.how}`), "", ...ai.rewrites.map((w) => `${w.field}: ${w.after}`), "", ...ai.plan.map((p) => `${p.window}: ${p.actions.join("; ")}`)]) : "",
  ].join("");
}
