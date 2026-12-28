import Link from "next/link";

import { AuditBar } from "./AuditBar";
import { Weight, cols } from "./ui";

export function PageHead({ trail, h1, answer, tone = "dark" }: { trail: [string, string][]; h1: string; answer?: string; tone?: "dark" | "aegean" }) {
  return (
    <header className={`ph ${tone}`} data-tone={tone}>
      <div className="super" aria-hidden="true">{cols}</div><span className="edge" aria-hidden="true" />
      <div className="wrap in-w">
        <nav className="crumb" aria-label="Breadcrumb">{trail.map(([t, h], i) => i < trail.length - 1 ? <span key={h}><Link href={h}>{t}</Link> /</span> : <span key={h} aria-current="page">{t}</span>)}</nav>
        <h1><Weight now>{h1}</Weight></h1>
        {answer && <p className="answer">{answer}</p>}
      </div>
    </header>
  );
}
export function EndAudit({ children = "See where your site stands." }: { children?: string }) {
  return <section className="sec end pg" data-tone="light" style={{ background: "var(--stone)" }}><div className="wrap split" style={{ alignItems: "end" }}><div><h2 className="h2"><Weight>{children}</Weight></h2><p className="lead" style={{ color: "#454c52" }}>About 30 live checks, with the evidence for each one. Free, with no email needed.</p></div><AuditBar /></div></section>;
}
