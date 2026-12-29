"use client";
import { Check } from "@phosphor-icons/react/dist/ssr/Check";
import { X } from "@phosphor-icons/react/dist/ssr/X";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Report } from "@/lib/audit/types";
import { BARS } from "@/lib/bars";
import { Weight } from "./ui";

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const Yes = ({ ok, children }: { ok: boolean; children: ReactNode }) => <span className="yn" data-ok={ok}>{ok ? <Check size={14} weight="bold" aria-hidden="true" /> : <X size={14} weight="bold" aria-hidden="true" />}{children}</span>;

/** The raw evidence: what the server sent, what each crawler met, what a machine can take away. */
export function Record({ report: { facts, tech } }: { report: Report }) {
  const [on, set] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const meter = (n: number, lo: number, hi: number, max: number, what: string) => <span className="len" data-ok={n >= lo && n <= hi}><i style={{ "--v": Math.min(1, n / max), "--lo": lo / max, "--hi": hi / max } as CSSProperties} aria-hidden="true" />{what}: {n} characters{n > hi ? ", will be cut off" : n < lo ? ", room for more" : ", good"}</span>;
  const url = new URL(facts.finalUrl);
  const PARTS: { name: string; tell: string; body: ReactNode }[] = [
    { name: "AI crawlers", tell: "What each crawler meets when it visits you.", body: (
      <ul className="crawl">{facts.bots.map((b, i) => <li key={b.name} style={{ "--f": BARS[Math.min(6, i)] } as CSSProperties}><strong>{b.name}</strong><small>{b.owner}</small><Yes ok={b.allowed}>{b.allowed ? "robots.txt allows" : "robots.txt blocks"}</Yes>{b.http === null ? <span className="yn">no answer</span> : <Yes ok={b.http < 400}>{b.http < 400 ? `HTTP ${b.http}` : `HTTP ${b.http}, refused`}</Yes>}</li>)}</ul>) },
    { name: "AI quotes", tell: "Passages an AI answer could lift from your site as they are.", body: tech.passages.length ? (
      <ol className="quo">{tech.passages.map((p) => <li key={p.text}><blockquote>{p.text}</blockquote><p>{p.page}<span>{p.words} words, {p.why.join(", ")}</span></p></li>)}</ol>) : <p className="none">We found none. No paragraph states a checkable fact in a length an engine can quote.</p> },
    { name: "Business facts", tell: "What a machine can say for certain about your business.", body: (
      <dl className="fac">{tech.entity.map((e) => <div key={e.label} data-src={e.source || "none"}><dt>{e.label}</dt><dd>{e.value || "Not found"}</dd><small>{e.source === "schema" ? "Stated in structured data" : e.source === "text" ? "Only read from the page" : "Machines have to guess"}</small></div>)}</dl>) },
    { name: "Google result", tell: "How this page can appear in search.", body: (
      <div className="serp"><div><p>{url.host}{url.pathname === "/" ? "" : url.pathname.replace(/\/$/, "").split("/").join(" › ")}</p><h5>{cut(facts.title || "No title: Google writes one for you", 60)}</h5><p>{cut(facts.description || "No description: Google picks a sentence from the page.", 158)}</p></div>
        {meter(facts.title.length, 25, 65, 90, "Title")}{meter(facts.description.length, 70, 165, 220, "Description")}</div>) },
    { name: "Pages", tell: `The ${tech.pages.length} pages we opened. Marked values need work.`, body: (
      <div className="pgs" tabIndex={0} role="region" aria-label="Pages table"><table><thead><tr>{["Page", "HTTP", "First byte", "Title", "Description", "Words", "H1", "Schema"].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{tech.pages.map((p) => <tr key={p.path}><th scope="row">{cut(p.path, 44)}</th><td data-bad={p.status >= 400}>{p.status}</td><td data-bad={p.ttfb > 800}>{p.ttfb} ms</td><td data-bad={p.title < 25 || p.title > 65}>{p.title}</td><td data-bad={p.description < 70 || p.description > 165}>{p.description}</td><td data-bad={p.words < 200}>{p.words.toLocaleString("en-GB")}</td><td data-bad={p.h1 !== 1}>{p.h1}</td><td data-bad={!p.schema}>{p.schema}</td></tr>)}</tbody></table>
        <p>{tech.linksTested} internal links tested, {tech.broken.length} broken{tech.broken.length ? `: ${tech.broken.slice(0, 6).map((b) => `${b.path} (${b.status})`).join(", ")}` : ""}.</p></div>) },
    { name: "Headings", tell: "The table of contents a machine builds from your page.", body: tech.outline.length ? (
      <ol className="outl">{tech.outline.slice(0, 24).map((h, i, a) => <li key={i} data-skip={i > 0 && h.level > a[i - 1].level + 1} style={{ "--l": h.level - 1 } as CSSProperties}><b>H{h.level}</b>{h.text}</li>)}</ol>) : <p className="none">No headings were found.</p> },
    { name: "Server", tell: "The response behind the page, before anything is drawn.", body: (
      <><dl className="srv">{tech.response.map((r) => <div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd>{r.note && <small>{r.note}</small>}</div>)}</dl>{tech.hops.length > 0 && <p className="none">Redirects: {[...tech.hops, facts.finalUrl].join(" → ")}</p>}</>) },
  ];
  const key = (e: React.KeyboardEvent) => {
    const to = e.key === "ArrowRight" ? on + 1 : e.key === "ArrowLeft" ? on - 1 : NaN;
    if (Number.isNaN(to)) return;
    const n = (to + PARTS.length) % PARTS.length; set(n);
    (tabs.current!.children[n] as HTMLElement).focus();
  };
  return (
    <div className="sec dark recd" data-tone="dark"><div className="wrap">
      <h3 className="h2"><Weight>What machines see.</Weight></h3>
      <div className="tabs" role="tablist" aria-label="Technical record" ref={tabs} onKeyDown={key}>{PARTS.map((p, i) => <button key={p.name} role="tab" id={`t${i}`} aria-controls={`p${i}`} aria-selected={i === on} tabIndex={i === on ? 0 : -1} onClick={(e) => { set(i); e.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }} style={{ "--f": BARS[i] } as CSSProperties}>{p.name}</button>)}</div>
      {PARTS.map((p, i) => <div key={p.name} role="tabpanel" id={`p${i}`} aria-labelledby={`t${i}`} hidden={i !== on} className="panel"><p className="tell">{p.tell}</p>{p.body}</div>)}
    </div></div>
  );
}
