"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { field } from "@/lib/bars";
import { track } from "./progress";

/** The opening scroll sequence. Turns scroll into one progress value for the scene and its captions. */
export function Sequence({ children, beats }: { children: ReactNode; beats: string[] }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current!, first = el.querySelector<HTMLElement>(".open")!, lines = [...el.querySelectorAll<HTMLElement>(".beat")];
    const at = (i: number) => [0.14 + i * 0.19, 0.325 + i * 0.19];
    const show = (n: HTMLElement, o: number, y: number) => { n.style.opacity = o.toFixed(3); n.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`; n.style.visibility = o < 0.01 ? "hidden" : "visible"; };
    const stop = track(el, (p) => {
      field.p = p;
      show(first, 1 - Math.min(1, Math.max(0, (p - 0.02) / 0.1)), p * -260);
      lines.forEach((l, i) => { const [a, b] = at(i), k = Math.min(1, Math.max(0, Math.min((p - a) / 0.05, (b - p) / 0.05))); show(l, k, (0.5 - (p - a) / (b - a)) * 70); });
    });
    return () => { stop(); field.p = 0; };
  }, []);
  return (
    <section className="hero dark" id="top" ref={root} data-window data-stage="hero" data-tone="dark">
      <div className="pin">
        <div className="open">{children}</div>
        {beats.map((b) => <p className="beat" key={b}>{/* The last word is not text on the page: it stands in the scene. */ b.endsWith("visible.") ? <>{b.slice(0, -9)} <span className="vh">visible.</span></> : b}</p>)}
      </div>
    </section>
  );
}
