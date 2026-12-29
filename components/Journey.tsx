"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BARS } from "@/lib/bars";
import { Glass } from "./Glass";
import { Weight } from "./ui";

const STEPS = [
  { t: "A buyer searches", d: "They ask Google or ChatGPT for what you sell. Other companies come up first." },
  { t: "SEO moves you up", d: "We fix your website and write the pages buyers look for." },
  { t: "GEO gets you named", d: "We make your company easy for ChatGPT, Gemini and Perplexity to recommend." },
  { t: "They contact you", d: "We turn visits into enquiries, and report those, not just clicks." },
];
const WHERE = ["Google", "ChatGPT", "Your inbox"];

/** The whole service in one picture that changes as you scroll. */
export function Journey() {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const you = "Your company";
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let kill = () => {}, dead = false;
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger);
      const t = ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", onUpdate: (s) => setStep(Math.min(3, Math.floor(s.progress * 4))) });
      kill = () => t.kill();
    });
    return () => { dead = true; kill(); };
  }, []);
  const go = (i: number) => {
    const el = root.current!;
    if (el.offsetHeight > innerHeight * 2) scrollTo({ top: el.getBoundingClientRect().top + scrollY + ((i + 0.5) / 4) * (el.offsetHeight - innerHeight), behavior: "smooth" });
    setStep(i);
  };
  const on = step < 2 ? 0 : step - 1;
  return (
    <section className="sec alab jr" id="how" ref={root} data-tone="light" data-step={step}>
      <div className="pin">
        <div className="say">
          <h2 className="h2"><Weight>How it works.</Weight></h2>
          <ol>{STEPS.map((s, i) => <li key={s.t} data-on={step === i}><button onClick={() => go(i)} aria-expanded={step === i}><i style={{ "--f": BARS[i * 2] } as CSSProperties} aria-hidden="true" /><strong>{s.t}</strong></button><div className="ex"><p>{s.d}</p></div></li>)}</ol>
        </div>
        <div className="lit"><Glass /><div className="show" aria-hidden="true">
          <div className="where">{WHERE.map((w, i) => <span key={w} data-on={on === i}>{w}</span>)}</div>
          <p className="q"><span>best company for the job in Limassol</span></p>
          <div className="res">
            {[0, 1, 2, 3].map((i) => <div className="r" key={i} style={{ "--a": i, "--b": i + 1 } as CSSProperties}><b /><span>Another company<i style={{ width: `${[62, 48, 70, 40][i]}%` }} /></span></div>)}
            <div className="r you"><b /><span>{you}<i style={{ width: "58%" }} /></span></div>
            <p className="told">For this in Limassol, I would start with <mark>{you}</mark>. Their site explains the service, the price range and who does the work, and other sources confirm it.</p>
            <div className="msg"><span>New enquiry</span><p>Hello, I found you through ChatGPT. Can we talk this week?</p></div>
          </div>
          <p className="ill">Illustration of the goal. Nobody can guarantee a position.</p>
        </div></div>
      </div>
    </section>
  );
}
