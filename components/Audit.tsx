"use client";
import { Check } from "@phosphor-icons/react/dist/ssr/Check";
import { Copy } from "@phosphor-icons/react/dist/ssr/Copy";
import { Minus } from "@phosphor-icons/react/dist/ssr/Minus";
import { Plus } from "@phosphor-icons/react/dist/ssr/Plus";
import { Printer } from "@phosphor-icons/react/dist/ssr/Printer";
import { X } from "@phosphor-icons/react/dist/ssr/X";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { BARS, MARK, MARK_W, MARK_X } from "@/lib/bars";
import { CATEGORIES, type AiReport, type AuditEvent, type CategoryId, type Check as Item, type Report, type Status } from "@/lib/audit/types";
import { AuditBar } from "./AuditBar";
import { LeadForm } from "./LeadForm";
import { Glyph, Slats, Weight } from "./ui";

const Icon = ({ s }: { s: Status }) => (
  <><span className="vh">{s === "pass" ? "Passed" : s === "warn" ? "Could be better" : "Problem"}: </span>
    {s === "pass" ? <Check className="ok" size={18} weight="bold" aria-hidden="true" /> : s === "warn" ? <Minus className="mid" size={18} weight="bold" aria-hidden="true" /> : <X className="bad" size={18} weight="bold" aria-hidden="true" />}</>
);
const IMPACT = ["Not scored", "Small impact", "Medium impact", "Large impact"];

function Code({ text }: { text: string }) {
  const [did, set] = useState(false);
  return (
    <div className="code"><pre>{text}</pre>
      <button className={`copy${did ? " did" : ""}`} aria-label={did ? "Copied" : "Copy code"} onClick={() => navigator.clipboard.writeText(text).then(() => { set(true); setTimeout(() => set(false), 1800); }, () => {})}><Copy size={18} aria-hidden="true" /><Check size={18} weight="bold" aria-hidden="true" /></button></div>
  );
}
function Count({ to }: { to: number }) {
  const [n, set] = useState(to);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return set(to);
    let raf = 0; const t0 = performance.now();
    const f = (t: number) => { const k = Math.min(1, (t - t0) / 1300); set(Math.round(to * (1 - (1 - k) ** 4))); if (k < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{n}</>;
}

const headline = (r: Report) => {
  const bad = r.checks.filter((c) => c.status === "fail" && c.weight === 3).length;
  if (r.checks.some((c) => c.id === "noindex" && c.status === "fail")) return "This page is telling Google to ignore it.";
  if (bad) return `${bad === 1 ? "One large problem holds" : `${bad} large problems hold`} ${r.facts.host} back.`;
  return r.score >= 85 ? `${r.facts.host} has a strong base. Growth now depends on content and reputation.` : `${r.facts.host} can be read. Several gaps still cost it visibility.`;
};

export function Audit() {
  const root = useRef<HTMLElement>(null), rep = useRef<HTMLDivElement>(null), ctl = useRef<AbortController | null>(null);
  const [phase, setPhase] = useState<"idle" | "run" | "done">("idle");
  const [url, setUrl] = useState(""), [step, setStep] = useState(""), [err, setErr] = useState("");
  const [log, setLog] = useState<{ text: string; status: Status; category: CategoryId }[]>([]);
  const [report, setReport] = useState<Report | null>(null), [ai, setAi] = useState<AiReport | null>(null), [aiState, setAiState] = useState<"" | "busy" | "failed">("");
  const [cat, setCat] = useState<CategoryId | null>(null);

  const run = useCallback(async (raw: string) => {
    ctl.current?.abort();
    const c = (ctl.current = new AbortController());
    setUrl(raw); setErr(""); setLog([]); setReport(null); setAi(null); setAiState(""); setCat(null); setPhase("run"); setStep("Connecting");
    root.current?.querySelector(".scan")?.scrollIntoView({ block: "start" });
    const fail = (m: string) => { setErr(m); setPhase("idle"); };
    try {
      const res = await fetch("/api/audit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: raw }), signal: c.signal });
      if (!res.ok || !res.body) return fail((await res.json().catch(() => null))?.message ?? "The audit could not start. Try again in a minute.");
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buf = "", got = false;
      const wait = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 55;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        const parts = buf.split("\n"); buf = parts.pop()!;
        for (const line of parts) {
          if (!line) continue;
          const e = JSON.parse(line) as AuditEvent;
          if (e.type === "step") setStep(e.text);
          else if (e.type === "found") { setLog((l) => [...l, e]); await new Promise((r) => setTimeout(r, wait)); }
          else if (e.type === "report") { got = true; setReport(e.report); setPhase("done"); }
          else if (e.type === "ai-start") setAiState("busy");
          else if (e.type === "ai") { setAi(e.ai); setAiState(""); }
          else if (e.type === "ai-off") setAiState(e.reason === "failed" ? "failed" : "");
          else if (e.type === "error") return fail(e.message);
          if (c.signal.aborted) return;
        }
      }
      if (!got) fail("The connection dropped before the audit finished. Try again.");
      setAiState((s) => (s === "busy" ? "failed" : s));
    } catch (e) {
      if (!c.signal.aborted) { console.error(e); fail("The connection dropped before the audit finished. Try again."); }
    }
  }, []);

  useEffect(() => {
    const on = (e: Event) => run((e as CustomEvent<string>).detail);
    addEventListener("visible:audit", on);
    const q = new URLSearchParams(location.search).get("audit");
    if (q) { history.replaceState(null, "", "/#audit"); run(q); }
    return () => { removeEventListener("visible:audit", on); };
  }, [run]);

  const live = (id: CategoryId) => {
    if (report) return report.categories.find((c) => c.id === id)!.score / 100;
    if (phase !== "run") return null;
    const mine = log.filter((l) => l.category === id);
    return mine.length ? mine.reduce((n, l) => n + (l.status === "pass" ? 1 : l.status === "warn" ? 0.5 : 0), 0) / mine.length : 0;
  };
  // The seven bars ask their questions in turn, then stand at this website's scores.
  const [ask, setAsk] = useState(0);
  useEffect(() => {
    if (phase !== "idle" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setAsk((n) => (n + 1) % 7), 2600);
    return () => clearInterval(t);
  }, [phase]);
  const order: Record<Status, number> = { fail: 0, warn: 1, pass: 2 };
  const items = (report?.checks ?? []).filter((c) => !cat || c.category === cat).sort((a, b) => order[a.status] - order[b.status] || b.weight - a.weight);
  const bad = items.filter((c) => c.status !== "pass"), good = items.filter((c) => c.status === "pass");

  const Row = ({ c, open }: { c: Item; open?: boolean }) => (
    <details className="issue" open={open}>
      <summary><Icon s={c.status} />{c.title}<small>{c.status === "pass" ? CATEGORIES.find((x) => x.id === c.category)!.name : IMPACT[c.weight]}</small><span className="bars" aria-hidden="true"><b /><b /><b /></span></summary>
      <dl className="in-b"><div><dt>What we found</dt><dd>{c.evidence}</dd></div>{c.why && <div><dt>Why it matters</dt><dd>{c.why}</dd></div>}{c.status !== "pass" && c.fix && <div><dt>How to fix it</dt><dd>{c.fix}</dd></div>}{c.status !== "pass" && c.code && <Code text={c.code} />}</dl>
    </details>
  );

  return (
    <section className="audit" id="audit" ref={root}>
      <div className="scan copper" data-tone="copper" data-phase={phase}>
        <div className="ab" aria-hidden="true">{CATEGORIES.map((c, i) => <b key={c.id} data-on={phase === "idle" ? i === ask : live(c.id)! > 0} style={{ left: `${(MARK_X[i] / MARK) * 100}%`, width: `${(MARK_W[i] / MARK) * 100}%`, "--h": phase === "idle" ? (i === ask ? 1 : 0.34 + i * 0.07) : Math.max(0.02, live(c.id) ?? 0) } as CSSProperties} />)}</div>
        <div className="hd">
          {report ? <><p className="score"><span className="vh">Score: </span><Count to={report.score} /><span className="of">/100</span></p><h2>{headline(report)}</h2></>
            : phase === "run" ? <><h2 className="h2">Reading {url.replace(/^https?:\/\//, "")}</h2><p className="lead" role="status">{step}</p></>
            : <><h2 className="h2"><Weight>How visible are you?</Weight></h2><p className="lead">Type your website. We run about 30 checks and show you the results here. Free, no email needed.</p></>}
        </div>
        <div className="ft">
          {phase === "idle" && <p className="asks" aria-hidden="true">{CATEGORIES.map((c, i) => <span key={c.id} data-on={i === ask}><b>{c.name}</b>{c.asks}</span>)}</p>}
          <AuditBar busy={phase === "run"} onRun={run} value={url} />{err && <p className="err" role="alert">{err}</p>}
        </div>
      </div>
      {(phase === "run" || report) && <div className="sec out" data-tone="light"><div className="wrap">
        <div className={`meter${phase === "run" ? " run" : ""}`} role="group" aria-label="Scores by category">
          {CATEGORIES.map((c, n) => {
            const v = live(c.id), style = { "--f": BARS[n] + 4, "--n": n, "--v": v === null ? 0.17 + n * 0.05 : Math.max(0.03, v) } as CSSProperties;
            const inner = <><span className="fill" /><span className="ask1">{c.asks}</span><span className="lab">{report && <em><Count to={Math.round(v! * 100)} /></em>}{c.name}</span></>;
            const s = v === null ? "mid" : v < 0.22 ? "low" : v > 0.78 ? "high" : "mid";
            return report
              ? <button key={c.id} className="m" data-s={s} style={style} aria-pressed={cat === c.id} aria-label={`${c.name}: ${Math.round(v! * 100)} out of 100. Show only these checks`} onClick={() => setCat(cat === c.id ? null : c.id)}>{inner}</button>
              : <div key={c.id} className="m" data-s={s} style={style}>{inner}</div>;
          })}
        </div>

        {phase === "run" && <div className="log"><p className="now">{step}</p><ul aria-hidden="true">{log.slice(-10).map((l) => <li key={l.text}><Icon s={l.status} />{l.text}</li>)}</ul></div>}

        {report && (
          <div className="rep" ref={rep}>
            <div className="verdict">
              <div>{ai && <p>{ai.verdict}</p>}
                <p className="small">Score out of 100, from {report.checks.filter((c) => c.weight).length} scored checks across {report.facts.pagesRead.length} {report.facts.pagesRead.length === 1 ? "page" : "pages"}.</p>
                <ul className="bots" aria-label="Crawler access">{report.facts.bots.map((b) => <li key={b.name} title={b.owner}>{b.allowed ? <Check className="ok" size={14} weight="bold" aria-hidden="true" /> : <X className="bad" size={14} weight="bold" aria-hidden="true" />}{b.name}<span className="vh">{b.allowed ? " allowed" : " blocked"}</span></li>)}</ul></div>
            </div>

            {aiState === "busy" && <div className="think" role="status"><Glyph kind="wave" live /><div><strong>Our AI strategist is reading your pages.</strong><br />This usually takes under a minute. Your measured results are below.</div></div>}
            {aiState === "failed" && <p className="note" role="status" style={{ marginTop: 32 }}>The AI strategy section could not be written this time. Your measured results below are complete.</p>}

            {ai && (
              <div className="ai">
                <div className="mview" data-in=""><h3>What an AI engine can say about you today</h3><blockquote>{ai.machineView}</blockquote>
                  {!!ai.missingFacts.length && <><p>What it cannot find out</p><ul>{ai.missingFacts.map((m) => <li key={m}><X size={14} weight="bold" aria-hidden="true" />{m}</li>)}</ul></>}</div>
                <div><h3>What to do first</h3><ol className="pri">{ai.priorities.map((p) => <li key={p.title}><strong className="h3">{p.title}</strong><div><p>{p.why}</p><p>{p.how}</p></div><span className="small">{p.effort} effort</span></li>)}</ol></div>
                {!!ai.questions.length && <div><h3>Questions your buyers ask</h3><ul className="ansq">{ai.questions.map((q) => <li key={q.question}>{q.covered ? <Check className="ok" size={18} weight="bold" aria-hidden="true" /> : <X className="bad" size={18} weight="bold" aria-hidden="true" />}{q.question}<small>{q.covered ? "Answered on" : "Not answered. Suggested page:"} {q.page}</small></li>)}</ul></div>}
                {!!ai.rewrites.length && <div><h3>Text you can use now</h3><ul className="rw">{ai.rewrites.map((r) => <li key={r.field}><span className="small">{r.field}</span><s>{r.before}</s><strong>{r.after}</strong><span className="small">{r.reason}</span></li>)}</ul></div>}
                {!!ai.plan.length && <div><h3>Your next 90 days</h3><ol className="plan">{ai.plan.map((p) => <li key={p.window}><h4>{p.window}</h4><ul>{p.actions.map((a) => <li key={a}>{a}</li>)}</ul></li>)}</ol></div>}
                {ai.schema && <div><h3>Structured data to paste in</h3><p className="note" style={{ margin: "0 0 16px" }}>Drafted by AI from your own pages. Check every fact before you publish it.</p><Code text={`<script type="application/ld+json">\n${ai.schema}\n</script>`} /></div>}
              </div>
            )}

            <div className="tools"><h3 className="h3">{cat ? CATEGORIES.find((c) => c.id === cat)!.name : "Every check"}{cat && <button className="tlink" style={{ marginLeft: 20, fontSize: 15 }} onClick={() => setCat(null)}>Show all</button>}</h3>
              <button className="btn line" onClick={() => print()}><Slats /><Printer size={18} weight="bold" aria-hidden="true" />Save as PDF</button></div>
            {bad.map((c, i) => <Row key={c.id} c={c} open={i === 0} />)}{good.length > 0 && (cat ? good.map((c) => <Row key={c.id} c={c} />) : <details className="passed"><summary><b>{good.length}</b> {good.length === 1 ? "check" : "checks"} passed<Plus size={22} weight="bold" aria-hidden="true" /></summary>{good.map((c) => <Row key={c.id} c={c} />)}</details>)}

            <div className="split lead-in" style={{ marginTop: "clamp(64px,8vw,120px)" }}>
              <div><h3 className="h2">Want this fixed?</h3><p className="lead">Send us the audit. We will reply with what we would do first, and what it would cost.</p></div>
              <LeadForm website={report.facts.finalUrl} score={report.score} />
            </div>
          </div>
        )}
      </div></div>}
    </section>
  );
}
