"use client";
import { useEffect, useRef } from "react";
import { Ico } from "./screens";

/** Types each text, holds it, clears it and starts the next. Rests while it is off screen. */
export function type(el: Element, texts: string[], put: (s: string) => void, idle = () => true) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  let k = 0, n = texts[0].length, dir = -1, t = 0, on = false;
  const step = () => {
    if (!on) return;
    if (!idle()) { t = window.setTimeout(step, 600); return; }
    n += dir; put(texts[k].slice(0, n));
    let wait = dir > 0 ? 45 + Math.random() * 60 : 22;
    if (dir > 0 && n >= texts[k].length) { dir = -1; wait = 2400; } else if (dir < 0 && n <= 0) { dir = 1; k = (k + 1) % texts.length; wait = 350; }
    t = window.setTimeout(step, wait);
  };
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting === on) return; on = e.isIntersecting; clearTimeout(t); if (on) t = window.setTimeout(step, 1800); });
  io.observe(el);
  return () => { io.disconnect(); clearTimeout(t); };
}
export function Typed({ asks }: { asks: string[] }) {
  const box = useRef<HTMLDivElement>(null), text = useRef<HTMLSpanElement>(null);
  useEffect(() => type(box.current!, asks, (s) => { text.current!.textContent = s; }), [asks]);
  return <div className="find" ref={box}><Ico n="gFind" s={22} /><p><span ref={text}>{asks[0]}</span><i /></p><b><Ico n="gGo" s={20} /></b></div>;
}
