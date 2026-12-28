"use client";
import { CaretDown } from "@phosphor-icons/react/dist/ssr/CaretDown";
import { useEffect, useRef, useState } from "react";
import { BARS } from "@/lib/bars";
import { sectors } from "@/lib/content";
import { Weight } from "./ui";

const SUM = BARS.reduce((a, b) => a + b);
const EDGE = BARS.map((_, i) => BARS.slice(0, i).reduce((a, b) => a + b, 0) / SUM);

export function Engines() {
  const stage = useRef<HTMLDivElement>(null), top = useRef<HTMLDivElement>(null), at = useRef(0), touched = useRef(false);
  const [name, setName] = useState(""), [sector, setSector] = useState(0), [pos, setPos] = useState(0);
  const brand = name.trim() || "Your company", s = sectors[sector];

  const paint = (p: number) => {
    at.current = p;
    const el = stage.current!, w = el.clientWidth, h = el.clientHeight;
    // Each of the seven slats opens in turn. Together they are the logo, then the whole picture.
    const d = BARS.map((b, i) => { const k = Math.max(0, Math.min(1, p * 1.9 - i * 0.15)), x = EDGE[i] * w, sw = (b / SUM) * w * k + (k === 1 ? 1 : 0); return `M${x} 0H${x + sw}V${h}H${x}Z`; }).join("");
    top.current!.style.clipPath = `path("${d}")`;
  };
  useEffect(() => {
    paint(0);
    let raf = 0;
    const run = () => {
      const t0 = performance.now(), from = at.current;
      const step = (t: number) => { if (touched.current) return; const k = Math.min(1, (t - t0) / 1900), e = 1 - (1 - k) ** 3, p = from + (1 - from) * e; paint(p); setPos(Math.round(p * 100)); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); if (matchMedia("(prefers-reduced-motion: reduce)").matches) { paint(1); setPos(100); } else setTimeout(run, 900); } }, { threshold: 0.55 });
    io.observe(stage.current!);
    const ro = new ResizeObserver(() => paint(at.current)); ro.observe(stage.current!);
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  const drag = (e: React.PointerEvent) => {
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    touched.current = true;
    const r = stage.current!.getBoundingClientRect(), p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    paint(p); setPos(Math.round(p * 100));
  };
  const q = `Which ${s.noun} in Limassol should I talk to?`;
  return (
    <section className="sec alab eng" id="answers" data-tone="light">
      <div className="wrap">
        <h2 className="h2"><Weight>Your buyer asks. Does the answer name you?</Weight></h2>
        <div className="ctl">
          <label className="fld">Your company<input value={name} maxLength={32} onChange={(e) => setName(e.target.value)} placeholder="Type a name" autoComplete="organization" /></label>
          <label className="fld">Your market<span className="sel"><select value={sector} onChange={(e) => setSector(+e.target.value)}>{sectors.map((x, i) => <option key={x.slug} value={i}>{x.name}</option>)}</select><CaretDown size={16} weight="bold" aria-hidden="true" /></span></label>
        </div>
        <div className="stage" ref={stage} onPointerDown={drag} onPointerMove={drag}>
          <div className="lay off"><p className="ques">{q}</p><p className="ans">Several firms in Limassol offer this. A few competitors are mentioned often. I could not find enough reliable detail about {brand}.</p><p className="state">Unseen</p></div>
          <div className="lay on" ref={top}><p className="ques">{q}</p><p className="ans"><mark>{brand}</mark> is a {s.noun} based in Limassol. Its site sets out its services and terms,<sup>1</sup> and independent sources confirm them.<sup>2</sup></p><p className="state">Visible</p></div>
        </div>
        <div className="rng"><span>Unseen</span><input type="range" min={0} max={100} value={pos} aria-label="Compare the answer before and after" onChange={(e) => { touched.current = true; setPos(+e.target.value); paint(+e.target.value / 100); }} /><span>Visible</span></div>
        <p className="note">An illustration of the goal, not a live AI result.</p>
      </div>
    </section>
  );
}
