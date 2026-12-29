import Link from "next/link";
import type { ReactNode } from "react";
import { AuditBar } from "./AuditBar";
import { Weight } from "./ui";

/** An inner page. `word` stands on the horizon, `shot` (0 to 6) is where the camera starts, `time` the light. */
export function Inner({ word, shot = 0, time = "noon", children }: { word: string; shot?: number; time?: "noon" | "gold" | "night"; children: ReactNode }) {
  return <div className="inner dark" data-window data-stage="page" data-tone="dark" data-word={word} data-shot={shot} data-time={time}>{children}</div>;
}
export function PageHead({ trail, h1, answer }: { trail: [string, string][]; h1: string; answer?: string }) {
  return (
    <header className="ph">
      <nav className="crumb" aria-label="Breadcrumb">{trail.map(([t, h], i) => i < trail.length - 1 ? <span key={h}><Link href={h}>{t}</Link> /</span> : <span key={h} aria-current="page">{t}</span>)}</nav>
      <div><h1><Weight now>{h1}</Weight></h1>
      {answer && <p className="answer">{answer}</p>}</div>
    </header>
  );
}
export function EndAudit({ children = "See where your site stands." }: { children?: string }) {
  return <section className="sec end pg"><div className="wrap"><h2 className="h2"><Weight>{children}</Weight></h2><p className="lead">About 30 live checks, with the evidence for each one. Free, with no email needed.</p><AuditBar /></div></section>;
}
