import Link from "next/link";
import type { ReactNode } from "react";
import { AuditBar } from "./AuditBar";
import { Fig } from "./Fig";
import { Weight } from "./ui";

export function Inner({ children }: { children: ReactNode }) {
  return <div className="inner" data-tone="light">{children}</div>;
}
/** `fig` picks the drawing beside the headline: 0 to 6, in the order of the services. */
export function PageHead({ trail, h1, answer, fig }: { trail: [string, string][]; h1: string; answer?: string; fig: number }) {
  return (
    <header className="ph">
      <nav className="crumb" aria-label="Breadcrumb">{trail.map(([t, h], i) => i < trail.length - 1 ? <span key={h}><Link href={h}>{t}</Link> /</span> : <span key={h} aria-current="page">{t}</span>)}</nav>
      <h1><Weight now>{h1}</Weight></h1>
      <Fig n={fig} className="now" />
      {answer && <p className="answer">{answer}</p>}
    </header>
  );
}
export function EndAudit({ children = "See where your site stands." }: { children?: string }) {
  return <section className="end copper" data-tone="copper"><h2 className="h2"><Weight>{children}</Weight></h2><div><p className="lead">About 30 live checks, with the evidence for each one. Free, with no email needed.</p><AuditBar /></div></section>;
}
