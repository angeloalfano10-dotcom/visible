"use client";
import { Check as Tick } from "@phosphor-icons/react/dist/ssr/Check";
import { Plus } from "@phosphor-icons/react/dist/ssr/Plus";
import { useState, type CSSProperties } from "react";
import { gain, rate } from "@/lib/audit/score";
import { CATEGORIES, type Check, type Report } from "@/lib/audit/types";
import { MARK, MARK_W, MARK_X } from "@/lib/bars";
import { Code, Icon } from "./Audit";
import { Weight } from "./ui";

const repairs = (checks: Check[]) => checks.filter((c) => c.status !== "pass" && c.weight).map((c) => ({ c, worth: gain(checks, c) })).sort((a, b) => b.worth - a.worth);
export const startingPicks = (checks: Check[]) => new Set(repairs(checks).slice(0, 3).map((r) => r.c.id));

/** Every problem, worth the most first. Picking one shows at once what the repair does to the score. */
export function FixFirst({ report, picks, onPicks }: { report: Report; picks: ReadonlySet<string>; onPicks: (s: ReadonlySet<string>) => void }) {
  const [all, setAll] = useState(false);
  const list = repairs(report.checks), then = rate(report.checks, picks), shown = all ? list : list.slice(0, 8);
  const flip = (id: string) => { const s = new Set(picks); if (!s.delete(id)) s.add(id); onPicks(s); };
  if (!list.length) return null;
  return (
    <div className="sec out fx" id="fixes" data-tone="light"><div className="wrap">
      <h3 className="h2"><Weight>What to fix first.</Weight></h3>
      <p className="lead">Pick a fix and watch your score move. The biggest gains are at the top.</p>
      <div className="fxg">
        <div className="sim">
          <p className="tot" aria-live="polite"><span className="vh">Score with these fixes: </span><b>{then.score}</b><span>{then.score > report.score ? `+${then.score - report.score} from ${report.score}` : "your score today"}</span></p>
          <div className="simb" aria-hidden="true">{CATEGORIES.map((c, i) => { const a = report.categories[i].score / 100, b = then.categories[i].score / 100; return (
            <span key={c.id} style={{ left: `${(MARK_X[i] / MARK) * 100}%`, width: `${(MARK_W[i] / MARK) * 100}%`, "--a": Math.max(0.01, a), "--b": Math.max(0.01, b), "--n": i } as CSSProperties}><i /><b /></span>); })}</div>
          <ul className="siml">{CATEGORIES.map((c, i) => <li key={c.id} data-up={then.categories[i].score > report.categories[i].score}>{c.name}<b>{then.categories[i].score}</b></li>)}</ul>
          <button className="tlink" onClick={() => onPicks(picks.size === list.length ? new Set() : new Set(list.map((r) => r.c.id)))}>{picks.size === list.length ? "Clear all" : `Pick all ${list.length}`}</button>
        </div>
        <div>
          <ul className="fxl">{shown.map(({ c, worth }) => (
            <li key={c.id} data-on={picks.has(c.id)}>
              <label className="tick"><input type="checkbox" checked={picks.has(c.id)} onChange={() => flip(c.id)} /><span aria-hidden="true"><Tick size={18} weight="bold" /></span><span className="vh">Include this fix: {c.title}</span></label>
              <details><summary><Icon s={c.status} /><span>{c.title}<small>{CATEGORIES.find((x) => x.id === c.category)!.name}</small></span><strong>+{worth < 1 ? worth.toFixed(1) : Math.round(worth)}<span className="vh"> points</span></strong><Plus size={18} weight="bold" aria-hidden="true" /></summary>
                <dl><div><dt>What we found</dt><dd className="ev">{c.evidence}</dd></div>{c.why && <div><dt>Why it matters</dt><dd>{c.why}</dd></div>}{c.fix && <div><dt>How to fix it</dt><dd>{c.fix}</dd></div>}{c.code && <Code text={c.code} />}</dl></details>
            </li>))}</ul>
          {list.length > 8 && !all && <button className="btn line more" onClick={() => setAll(true)}>Show all {list.length}</button>}
        </div>
      </div>
    </div></div>
  );
}
