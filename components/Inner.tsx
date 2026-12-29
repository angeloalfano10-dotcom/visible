import { ArrowDown } from "@phosphor-icons/react/dist/ssr/ArrowDown";
import Link from "next/link";
import type { ReactNode } from "react";
import { TESTS } from "@/lib/audit/types";
import { Art } from "./Art";
import { AuditBar } from "./AuditBar";
import { Keys } from "./Keys";
import { Slats, Weight, cols } from "./ui";

export function Inner({ children }: { children: ReactNode }) {
  return <div className="inner" data-tone="light">{children}</div>;
}
/** `kind` or `asks` picks the moving picture beside the headline. */
export function PageHead({ trail, h1, answer, kind, asks, cta = true, home }: { trail: [string, string][]; h1: string; answer?: string; kind?: string; asks?: string[]; cta?: boolean; home?: boolean }) {
  return (
    <header className="top dark" data-tone="dark">
      <div className="tones" aria-hidden="true">{cols}</div>
      <div className="say">
        <nav className="crumb" aria-label="Breadcrumb">{trail.map(([t, h], i) => i < trail.length - 1 ? <span key={h}><Link href={h}>{t}</Link> /</span> : <span key={h} aria-current="page">{t}</span>)}</nav>
        <h1><Weight now>{h1}</Weight></h1>
        {answer && <p className="answer">{answer}</p>}
        {home && <Link className="btn" href="/"><Slats />Go to the home page</Link>}
        {cta && <a className="btn" href="#check"><Slats />Get my free audit<ArrowDown size={18} weight="bold" aria-hidden="true" /></a>}
      </div>
      <div className="show"><Art kind={kind} asks={asks} /></div>
    </header>
  );
}
export function EndAudit({ children = "How visible are you?" }: { children?: string }) {
  return <section className="scan cobalt" id="check" data-tone="cobalt" data-phase="idle"><div className="hd"><h2 className="h2"><Weight>{children}</Weight></h2><p className="lead">Type your website. We run {TESTS} tests and show you your score and your three biggest fixes. Free.</p></div><div className="ft"><AuditBar /></div><Keys /></section>;
}
