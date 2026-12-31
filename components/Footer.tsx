"use client";
import Link from "next/link";
import { useRef } from "react";
import { guides, sectors, services } from "@/lib/content";
import { MARK, MARK_W, MARK_X } from "@/lib/bars";
import { site } from "@/lib/site";
import { Logo } from "./ui";

export function Footer() {
  const keys = useRef<HTMLSpanElement>(null);
  const play = (e: React.PointerEvent) => {
    [...keys.current!.children].forEach((b) => { const r = b.getBoundingClientRect(); (b as HTMLElement).style.transform = `scaleY(${1 - 0.62 * Math.exp(-(((e.clientX - r.left - r.width / 2) / (innerWidth * 0.035)) ** 2))})`; });
  };
  const rest = () => [...keys.current!.children].forEach((b) => ((b as HTMLElement).style.transform = ""));
  return (
    <footer className="foot dark" data-tone="dark">
      <div className="wrap cols">
        <div><Logo /><p className="small" style={{ marginTop: 18, maxWidth: "34ch" }}>{site.tagline}</p>
          <address className="small" style={{ fontStyle: "normal", marginTop: 14 }}>{site.street && <>{site.street}<br /></>}{[site.postcode, site.city].filter(Boolean).join(" ")}, {site.country}{site.email && <><br /><a href={`mailto:${site.email}`}>{site.email}</a></>}{site.phone && <><br /><a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a></>}</address></div>
        <nav aria-label="Services"><h2>Services</h2><ul><li><Link href="/seo-cyprus">SEO Cyprus</Link></li>{services.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}><span className="ro"><span>{s.name}</span></span></Link></li>)}</ul></nav>
        <nav aria-label="Industries"><h2>Industries</h2><ul>{sectors.map((s) => <li key={s.slug}><Link href={`/industries/${s.slug}`}><span className="ro"><span>{s.name}</span></span></Link></li>)}</ul></nav>
        <nav aria-label="Guides"><h2>Guides</h2><ul>{guides.slice(0, 5).map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`}>{g.h1.replace(/: .*/, "")}</Link></li>)}<li><Link href="/guides">All guides</Link></li><li><Link href="/privacy">Privacy</Link></li></ul></nav>
      </div>
      <div className="giant" data-in="" aria-hidden="true" onPointerMove={play} onPointerLeave={rest}><span className="keys" ref={keys}>{MARK_X.map((x, n) => <b key={n} style={{ "--n": n, left: `${(x / MARK) * 100}%`, width: `${(MARK_W[n] / MARK) * 100}%` } as React.CSSProperties} />)}</span><span className="ltr">{[..."Visible"].map((c, i) => <b key={i} style={{ "--i": i } as React.CSSProperties}>{c}</b>)}</span></div>
    </footer>
  );
}
