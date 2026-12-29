"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { track } from "./progress";

/** One sentence says who we work with. Its words light up as it is read. */
const PARTS: [string, string?][] = [["We are based in Limassol. We work with"], ["real estate developers,", "real-estate"], ["hotels and restaurants,", "hotels-hospitality"], ["shipping companies,", "shipping-maritime"], ["fintech firms", "fintech-forex"], ["and"], ["software companies", "b2b-saas"], ["across Cyprus, Europe and MENA."]];

export function Statement() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!, words = [...el.querySelectorAll<HTMLElement>(".w1")];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { words.forEach((w) => (w.dataset.lit = "")); return; }
    const text = el.querySelector("p")!;
    return track(el, (p) => words.forEach((w, i) => w.toggleAttribute("data-lit", p * (words.length + 1) > i + 0.5)), () => { const r = text.getBoundingClientRect(); return (innerHeight * 0.82 - r.top) / (r.height + innerHeight * 0.2); });
  }, []);
  const word = (w: string, i: number) => <span key={i}><span className="w1">{w}</span> </span>;
  return (
    <section className="state" id="industries" data-tone="light" ref={root}>
      <h2 className="vh">Who we work with</h2>
      <p>{PARTS.map(([t, slug], i) => slug ? <Link key={i} href={`/industries/${slug}`}>{t.split(" ").map(word)}</Link> : <span key={i}>{t.split(" ").map(word)}</span>)}</p>
    </section>
  );
}
