"use client";
import { useEffect, useRef } from "react";
import { field } from "@/lib/bars";
import { PEW } from "@/lib/site";

/** Drives the WebGL field through its states as the page scrolls, and swaps the matching text. */
export function Shift() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    let kill = () => {}, dead = false;
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom bottom", onUpdate: (t) => {
          const p = t.progress; // 0 to 1 over the hero's exit and the three beats
          field.state = p < 0.3 ? p / 0.3 : p < 0.52 ? 1 : p < 0.74 ? 1 + (p - 0.52) / 0.22 : 2;
        } });
        for (const [sel, to] of [["#industries", 3], ["#contact", 4]] as const)
          if (document.querySelector(sel)) ScrollTrigger.create({ trigger: document.querySelector(sel)!, start: "top 95%", end: "top 5%", onUpdate: (t) => { field.state = to - 1 + t.progress; } });
        if (!still) {
          const beats = gsap.utils.toArray<HTMLElement>(".beat");
          const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 35%", end: "bottom bottom", scrub: 0.5 } });
          tl.fromTo(beats[0], { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 1 }, 0).to(beats[0], { autoAlpha: 0, y: -50, duration: 0.8 }, 2.6)
            .fromTo(beats[1], { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 1 }, 3.5).from(".duo b", { scaleY: 0, duration: 1.1, stagger: 0.25 }, 4).to({}, { duration: 2.4 });
        }
      }, root);
      kill = () => ctx.revert();
    });
    return () => { dead = true; kill(); };
  }, []);
  return (
    <section className="shift dark" ref={root} data-window data-tone="dark" id="shift" aria-label="What changed in search">
      <div className="pin">
        <div className="beat"><h2>Search used to give you ten chances.</h2><p>Ten links, and a buyer who compared them. You could sit in sixth place and still get the call.</p></div>
        <div className="beat"><p className="big" style={{ marginTop: 0, color: "var(--ink)" }}>Now it gives one answer.</p>
          <div className="duo" role="img" aria-label="People click a normal result in 15% of Google visits without an AI summary, and in 8% with one."><div style={{ height: "100%" }}><b /><span>15%</span><small>click a result without an AI summary</small></div><div style={{ height: "53%" }}><b /><span>8%</span><small>click a result when one appears</small></div></div>
          <p className="src">Share of Google visits, US adults, March 2025. Source: <a href={PEW} target="_blank" rel="noopener">Pew Research Center</a></p></div>
      </div>
    </section>
  );
}
