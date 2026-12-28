"use client";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { Check } from "@phosphor-icons/react/dist/ssr/Check";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BARS } from "@/lib/bars";
import { services } from "@/lib/content";
import { Glyph, Weight } from "./ui";

export function Disciplines() {
  const root = useRef<HTMLElement>(null), row = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);
  useEffect(() => {
    // Panels keep one fixed width, so text does not rewrap while a bar opens.
    const size = () => { const w = row.current!.clientWidth - 48; let open = w; for (let k = 0; k < 8; k++) open = w - BARS.slice(1).reduce((a, b) => a + Math.max(46, (open / 62) * b), 0); row.current!.style.setProperty("--pw", `${Math.floor(open)}px`); };
    size(); const ro = new ResizeObserver(size); ro.observe(row.current!);
    let kill = () => {}, dead = false;
    if (matchMedia("(min-width: 901px) and (prefers-reduced-motion: no-preference)").matches)
      Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
        if (dead) return;
        gsap.registerPlugin(ScrollTrigger);
        const t = ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", onUpdate: (s) => setOn(Math.min(6, Math.floor(s.progress * 7))) });
        kill = () => t.kill();
      });
    return () => { dead = true; kill(); ro.disconnect(); };
  }, []);
  const pick = (i: number) => {
    const el = root.current!;
    if (innerWidth > 900 && el.offsetHeight > innerHeight * 2) {
      const y = el.getBoundingClientRect().top + scrollY + ((i + 0.5) / 7) * (el.offsetHeight - innerHeight);
      const lenis = (window as unknown as { __lenis?: { scrollTo(y: number, o: object): void } }).__lenis;
      if (lenis) lenis.scrollTo(y, { duration: 0.9 }); else scrollTo({ top: y });
    }
    setOn(i);
  };
  return (
    <section className="sec alab disc" id="services" ref={root} data-tone="light">
      <div className="pin">
        <div className="hd"><h2 className="h2"><Weight>Seven disciplines. One signal.</Weight></h2><Link className="tlink" href="/services">All services <ArrowRight size={16} weight="bold" aria-hidden="true" /></Link></div>
        <div className="dbars" ref={row}>
          {services.map((s, i) => (
            <div className="db" key={s.slug} data-on={on === i} style={{ "--f": BARS[i] } as CSSProperties}>
              <button className="tab" aria-expanded={on === i} aria-controls={`d-${s.slug}`} onClick={() => pick(i)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && pick(i)}><span>{s.bar}</span></button>
              <div className="pan" id={`d-${s.slug}`}>
                <div><h3>{s.name}</h3><p>{s.line}</p></div>
                <ul>{s.get.map((g) => <li key={g}><Check size={16} weight="bold" aria-hidden="true" />{g}</li>)}</ul>
                <div className="ft"><Link className="tlink" href={`/services/${s.slug}`}>{s.name} in detail <ArrowRight size={16} weight="bold" aria-hidden="true" /></Link><Glyph kind={on === i ? s.glyph : "noise"} live={on === i} /></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
