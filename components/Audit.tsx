"use client";
import { Check } from "@phosphor-icons/react/dist/ssr/Check";
import { LockSimple } from "@phosphor-icons/react/dist/ssr/LockSimple";
import { Copy } from "@phosphor-icons/react/dist/ssr/Copy";
import { Minus } from "@phosphor-icons/react/dist/ssr/Minus";
import { Plus } from "@phosphor-icons/react/dist/ssr/Plus";
import { Printer } from "@phosphor-icons/react/dist/ssr/Printer";
import { X } from "@phosphor-icons/react/dist/ssr/X";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { BAND_W, BAND_X } from "@/lib/bars";
import { rate, repairs } from "@/lib/audit/score";
import { CATEGORIES, TESTS, type AiReport, type AuditEvent, type CategoryId, type Check as Item, type Report, type Status } from "@/lib/audit/types";
import { AuditBar } from "./AuditBar";
import { FixFirst, startingPicks } from "./FixFirst";
import { LeadForm } from "./LeadForm";
import { Record as TechRecord } from "./Record";
import { Keys } from "./Keys";
import { Glyph, Slats, Weight } from "./ui";

export const Icon = ({ s }: { s: Status }) => (
  <><span className="vh">{s === "pass" ? "Passed" : s === "warn" ? "Could be better" : "Problem"}: </span>
    {s === "pass" ? <Check className="ok" size={18} weight="bold" aria-hidden="true" /> : s === "warn" ? <Minus className="mid" size={18} weight="bold" aria-hidden="true" /> : <X className="bad" size={18} weight="bold" aria-hidden="true" />}</>
);

export function Code({ text }: { text: string }) {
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

/** The best and worst of the seven parts in words, because the bars alone do not say what they are. */
const spread = (r: Report) => {
  const s = r.categories.map((c) => ({ n: CATEGORIES.find((x) => x.id === c.id)!.name, v: c.score })).sort((a, b) => a.v - b.v), low = s[0], top = s[s.length - 1];
  return low.v === top.v ? null : <dl className="spread"><div><dt>Weakest</dt><dd>{low.n}<b>{low.v}</b></dd></div><div><dt>Strongest</dt><dd>{top.n}<b>{top.v}</b></dd></div></dl>;
};
/** The last audit in this tab, so a refresh or a visit to another page does not lose it. */
const KEEP = "visible:audit";

export function Audit() {
  const root = useRef<HTMLElement>(null), rep = useRef<HTMLDivElement>(null), ctl = useRef<AbortController | null>(null);
  const [phase, setPhase] = useState<"idle" | "run" | "done">("idle");
  const [url, setUrl] = useState(""), [step, setStep] = useState(""), [err, setErr] = useState("");
  const [log, setLog] = useState<{ text: string; evidence: string; status: Status; category: CategoryId }[]>([]);
  const [report, setReport] = useState<Report | null>(null), [ai, setAi] = useState<AiReport | null>(null), [aiState, setAiState] = useState<"" | "busy" | "failed">("");
  const [picks, setPicks] = useState<ReadonlySet<string>>(new Set());
  const [bar, setBar] = useState(false);

  const run = useCallback(async (raw: string) => {
    ctl.current?.abort();
    const c = (ctl.current = new AbortController());
    setUrl(raw); setErr(""); setLog([]); setReport(null); setAi(null); setAiState(""); setPicks(new Set()); setPhase("run"); setStep("Connecting");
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
          else if (e.type === "report") { got = true; setReport(e.report); setPicks(startingPicks(e.report.checks)); setPhase("done"); }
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
    else try {
      const k = JSON.parse(sessionStorage.getItem(KEEP) ?? "null") as { url: string; report: Report; ai: AiReport | null } | null;
      if (k?.report) { setUrl(k.url); setReport(k.report); setAi(k.ai); setPicks(startingPicks(k.report.checks)); setPhase("done"); }
    } catch { /* Storage is off, or holds an old shape. The empty form is a fine start. */ }
    return () => { removeEventListener("visible:audit", on); };
  }, [run]);

  useEffect(() => { if (report) try { sessionStorage.setItem(KEEP, JSON.stringify({ url, report, ai })); } catch { /* Private windows can refuse. */ } }, [report, ai, url]);
  const clear = () => { ctl.current?.abort(); try { sessionStorage.removeItem(KEEP); } catch { /* As above. */ } setReport(null); setPhase("idle"); setAi(null); setAiState(""); };

  const live = (id: CategoryId) => {
    if (report) return report.categories.find((c) => c.id === id)!.score / 100;
    if (phase !== "run") return null;
    const mine = log.filter((l) => l.category === id);
    return mine.length ? mine.reduce((n, l) => n + (l.status === "pass" ? 1 : l.status === "warn" ? 0.5 : 0), 0) / mine.length : 0;
  };
  // The reminder bar stays while the report is read, and leaves once the form itself is on screen.
  useEffect(() => {
    if (!report) return setBar(false);
    const seen = { rep: false, fix: false };
    const io = new IntersectionObserver((es) => { for (const e of es) seen[(e.target as HTMLElement).dataset.part as "rep" | "fix"] = e.isIntersecting; setBar(seen.rep && !seen.fix); }, { rootMargin: "0px 0px -25% 0px" });
    rep.current!.querySelectorAll("[data-part]").forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [report]);

  const passed = report?.checks.filter((c) => c.status === "pass") ?? [];
  const goal = report ? rate(report.checks, picks).score : 0, chosen = report?.checks.filter((c) => picks.has(c.id) && c.title) ?? [], shut = report?.locked ? repairs(report.checks).filter((r) => !r.c.title).length : 0;
  const many = `${picks.size} ${picks.size === 1 ? "fix" : "fixes"}`;
  // While it reads and after, the seven bars stand at this website's scores.
  const bars = CATEGORIES.map((c, i) => {
    const n = live(c.id) ?? 0;
    return <span key={c.id} title={c.name} data-on={n > 0} style={{ left: `${BAND_X[i]}%`, width: `${BAND_W[i]}%`, "--h": Math.max(0.02, n) } as CSSProperties}><b />{report && <em><span className="vh">{c.name}: </span>{Math.round(n * 100)}</em>}</span>;
  });

  return (
    <section className="audit" id="audit" ref={root}>
      <div className="scan cobalt" data-tone="cobalt" data-phase={phase}>
        {phase !== "idle" && <div className="ab" role="group" aria-label="The seven parts of the audit">{bars}</div>}
        <div className="hd">
          {report ? <><p className="score"><span className="vh">Score: </span><Count to={report.score} /><span className="of">/100</span></p><h2>{headline(report)}</h2>{spread(report)}{report.example && <p className="lead">This is an example. The company and its numbers are made up.</p>}</>
            : phase === "run" ? <><h2 className="h2">Reading {url.replace(/^https?:\/\//, "")}</h2><p className="lead" role="status">{step}</p><p className="count"><b>{Math.min(log.length, TESTS)}</b> of {TESTS} tests done<button type="button" className="tlink" onClick={clear}>Stop</button></p></>
            : <><h2 className="h2"><Weight>How visible are you?</Weight></h2><p className="lead">Type your website. We run {TESTS} tests and show you your score and your three biggest fixes. Free.</p></>}
        </div>
        <div className="ft">
          {phase === "run" && <ul className="feed" aria-hidden="true">{log.slice(-7).map((l) => <li key={log.indexOf(l)}><Icon s={l.status} /><span>{l.text}<small>{l.evidence}</small></span></li>)}</ul>}
          {report ? <div className="acts"><a className="btn" href="#fixes"><Slats />See what to fix</a><button className="tlink" onClick={clear}>Test another website</button></div>
            : phase === "idle" && <AuditBar onRun={run} value={url} />}{err && <p className="err" role="alert">{err}</p>}
        </div>
        {phase === "idle" && <Keys />}
      </div>

      {report && <div className="rep" ref={rep}>
        <div data-part="rep">
          <FixFirst report={report} picks={picks} onPicks={setPicks} />
          {!report.locked && <TechRecord report={report} />}
          {(aiState === "busy" || ai) && <div className="sec out" data-tone="light"><div className="wrap">
            {aiState === "busy" && <div className="think" role="status"><Glyph kind="wave" live /><div><strong>Our AI strategist is reading your pages.</strong><br />This usually takes under a minute. Your measured results are above.</div></div>}
            {ai && (
              <div className="ai">
                <p className="verd">{ai.verdict}</p>
                <div className="mview" data-in=""><h3>What an AI engine can say about you today</h3><blockquote>{ai.machineView}</blockquote>
                  {!!ai.missingFacts.length && <><p>What it cannot find out</p><ul>{ai.missingFacts.map((m) => <li key={m}><X size={14} weight="bold" aria-hidden="true" />{m}</li>)}</ul></>}</div>
                <div><h3>What to do first</h3><ol className="pri">{ai.priorities.map((p) => <li key={p.title}><strong className="h3">{p.title}</strong><div><p>{p.why}</p><p>{p.how}</p></div><span className="small">{p.effort} effort</span></li>)}</ol></div>
                {!!ai.questions.length && <div><h3>Questions your buyers ask</h3><ul className="ansq">{ai.questions.map((q) => <li key={q.question}>{q.covered ? <Check className="ok" size={18} weight="bold" aria-hidden="true" /> : <X className="bad" size={18} weight="bold" aria-hidden="true" />}{q.question}<small>{q.covered ? "Answered on" : "Not answered. Suggested page:"} {q.page}</small></li>)}</ul></div>}
                {!!ai.rewrites.length && <div><h3>Text you can use now</h3><ul className="rw">{ai.rewrites.map((r) => <li key={r.field}><span className="small">{r.field}</span><s>{r.before}</s><strong>{r.after}</strong><span className="small">{r.reason}</span></li>)}</ul></div>}
                {!!ai.plan.length && <div><h3>Your next 90 days</h3><ol className="plan">{ai.plan.map((p) => <li key={p.window}><h4>{p.window}</h4><ul>{p.actions.map((a) => <li key={a}>{a}</li>)}</ul></li>)}</ol></div>}
                {ai.schema && <div><h3>Structured data to paste in</h3><p className="note" style={{ margin: "0 0 16px" }}>Drafted by AI from your own pages. Check every fact before you publish it.</p><Code text={`<script type="application/ld+json">\n${ai.schema}\n</script>`} /></div>}
              </div>
            )}
          </div></div>}
          {!report.locked && <div className="sec out pas" data-tone="light"><div className="wrap">
            {aiState === "failed" && <p className="note" role="status">The AI strategy section could not be written this time. Your measured results are complete.</p>}
            <details className="passed"><summary><b>{passed.length}</b> {passed.length === 1 ? "test" : "tests"} passed<Plus size={22} weight="bold" aria-hidden="true" /></summary>
              <ul className="pl">{passed.map((c) => <li key={c.id}><Icon s="pass" /><div><strong>{c.title}</strong><span>{c.evidence}</span></div></li>)}</ul></details>
            <div className="tools"><button className="btn line" onClick={() => { document.querySelectorAll<HTMLDetailsElement>(".rep details").forEach((d) => (d.open = true)); setTimeout(print, 60); }}><Slats /><Printer size={18} weight="bold" aria-hidden="true" />Save as PDF</button></div>
          </div></div>}
        </div>
        <div className="sec cobalt cta" id="fix" data-tone="cobalt" data-part="fix"><div className="wrap two2">
          <div>
            <h3 className="h2">{shut ? "Want the rest of this?" : "Want us to fix this?"}</h3>
            {picks.size > 0 && <p className="jump" aria-label={`Score today ${report.score}, after ${many}: ${goal}`}><span>{report.score}</span><i style={{ "--v": goal / 100 } as CSSProperties} aria-hidden="true" /><strong>{goal}</strong></p>}
            {shut > 0 ? <><p className="lead">Ask for a free 15-minute review. We walk through one real customer journey on your website with you, from search to enquiry.</p>
              <ul className="want" aria-label="What is in the full audit">{[`${shut} more ${shut === 1 ? "fix" : "fixes"}, with the steps for each`, "What every AI crawler meets on your website", "A check of each page we opened"].map((t) => <li key={t}><LockSimple size={18} weight="fill" aria-hidden="true" />{t}</li>)}</ul></>
            : <><p className="lead">{picks.size ? `Your score today, and after the ${many} you picked. Send us the audit. We reply with a plan and a price.` : "Send us the audit. We reply with what we would do first, and what it costs."}</p>
            {chosen.length > 0 && <ul className="want" aria-label="Problems you picked">{chosen.slice(0, 6).map((c) => <li key={c.id}><Minus size={18} weight="bold" aria-hidden="true" />{c.title}</li>)}{chosen.length > 6 && <li>and {chosen.length - 6} more</li>}</ul>}</>}
          </div>
          <LeadForm {...(report.example ? {} : { website: report.facts.finalUrl, score: report.score, fixes: chosen.map((c) => c.title) })} label={shut ? "Ask for my 15-minute review" : "Get my plan and price"} />
        </div></div>
        <div className="nudge cobalt" data-on={bar} inert={!bar}><p><b>{report.score}</b>{goal > report.score && <> to <b>{goal}</b> with {many}</>}</p><a className="btn" href="#fix"><Slats />{shut ? "Get the rest" : "Have us fix it"}</a></div>
      </div>}
    </section>
  );
}
