"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { BARS, MARK, MARK_W, MARK_X } from "@/lib/bars";

type Rect = { x: number; y: number; w: number; h: number };
const clamp = (t: number) => Math.max(0, Math.min(1, t)), smooth = (t: number) => t * t * (3 - 2 * t), mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Scroll position where each pose is reached and left. */
const HOLD = [[0, 0.05], [0.19, 0.31], [0.42, 0.54], [0.65, 0.76], [0.97, 1]];
const LINES = [[0.17, 0.335], [0.4, 0.565], [0.63, 0.785]];
const ROWS = [0.94, 0.78, 0.88, 0.7, 0.82, 0.62, 0.5], WAVE = [0.24, 0.52, 0.86, 0.62, 1, 0.5, 0.32];

/**
 * The opening. Seven bars, one job each time: the logo, then a list of search results, then an AI
 * answer being spoken, then growth. At the end they widen until they are the next section.
 */
export function Sequence({ children, beats }: { children: ReactNode; beats: string[] }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current!, pin = el.querySelector<HTMLElement>(".pin")!, slot = el.querySelector<HTMLElement>(".slot")!, bars = [...slot.querySelectorAll<HTMLElement>("b")];
    const first = [...el.querySelectorAll<HTMLElement>(".say,.act")], lines = [...el.querySelectorAll<HTMLElement>(".beat")], fine = matchMedia("(pointer: fine)").matches;
    let W = 0, H = 0, s: Rect = { x: 0, y: 0, w: 1, h: 1 }, area: Rect = s, raf = 0, p = -1, last = 0, age = 0, mx = -1, near = 0, key = 0;
    const bump = new Float32Array(7), vel = new Float32Array(7);
    const measure = () => {
      const a = pin.getBoundingClientRect(), b = slot.getBoundingClientRect(), pad = parseFloat(getComputedStyle(first[0].parentElement!).paddingLeft);
      W = a.width; H = a.height; s = { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height };
      area = W > 900 && W > H ? { x: W * 0.58, y: H * 0.2, w: W * 0.42 - pad, h: H * 0.62 } : { x: pad, y: H * 0.42, w: W - 2 * pad, h: H * 0.44 };
    };
    const pose = (k: number, i: number, t: number): Rect => {
      if (k === 1) { const r = area.h / 7; return { x: area.x, y: area.y + r * i, w: area.w * ROWS[i], h: r * 0.36 }; }
      if (k === 2) { const c = area.w / 7, h = area.h * WAVE[i] * (0.72 + 0.28 * Math.sin(t * 3.1 + i * 1.25)); return { x: area.x + c * i + c * 0.28, y: area.y + (area.h - h) / 2, w: c * 0.44, h }; }
      if (k === 3) { const h = area.h * (0.1 + 0.9 * (i / 6) ** 1.6); return { x: area.x + (MARK_X[i] / MARK) * area.w, y: area.y + area.h - h, w: (MARK_W[i] / MARK) * area.w, h }; }
      const sum = BARS.reduce((a, b) => a + b), before = BARS.slice(0, i).reduce((a, b) => a + b, 0);
      return { x: (before / sum) * W - 1, y: 0, w: (BARS[i] / sum) * W + 2, h: H };
    };
    /** At rest the mark breathes: a signal passes through it, or the bars gather weight under the pointer. */
    const rest = (t: number): Rect[] => {
      const sweep = ((t / 6.5) % 1) * 2.2 - 0.6;
      const w = MARK_W.map((v, i) => { const at = i / 6, by = mx < 0 ? 0 : Math.exp(-(((mx - at) / 0.17) ** 2)) * near; return v * (1 + 0.42 * Math.exp(-(((sweep - at) / 0.15) ** 2)) * (1 - near) + 1.15 * by); });
      const extra = w.reduce((a, b) => a + b) - MARK_W.reduce((a, b) => a + b), k = 1 - extra / (MARK - MARK_W.reduce((a, b) => a + b));
      let x = 0;
      return w.map((v, i) => { const r = { x: s.x + (x / MARK) * s.w, y: s.y - bump[i] * s.h * 0.08, w: (v / MARK) * s.w, h: s.h * (1 + bump[i] * 0.08) }; x += v + (i < 6 ? (MARK_X[i + 1] - MARK_X[i] - MARK_W[i]) * k : 0); return r; });
    };
    const paint = (dt: number) => {
      age += dt;
      const goal = clamp(-el.getBoundingClientRect().top / (el.offsetHeight - innerHeight));
      p = p < 0 ? goal : p + (goal - p) * (1 - Math.exp(-dt * 10));
      let k = 0; while (k < 4 && p > HOLD[k + 1][0]) k++;
      const n = Math.min(4, k + 1), t = clamp((p - HOLD[k][1]) / (HOLD[n][0] - HOLD[k][1] || 1)), home = k === 0 ? rest(age) : null;
      bars.forEach((b, i) => {
        vel[i] += (-bump[i] * 170 - vel[i] * 13) * dt; bump[i] += vel[i] * dt;
        const e = smooth(clamp(t * 1.45 - (i / 6) * 0.45)), A = home ? home[i] : pose(k, i, age), B = pose(n, i, age);
        const bx = s.x + (MARK_X[i] / MARK) * s.w, bw = (MARK_W[i] / MARK) * s.w;
        b.style.transform = `translate3d(${(mix(A.x, B.x, e) - bx).toFixed(2)}px,${(mix(A.y, B.y, e) - s.y).toFixed(2)}px,0) scale(${(mix(A.w, B.w, e) / bw).toFixed(4)},${(mix(A.h, B.h, e) / s.h).toFixed(4)})`;
      });
      bars[6].dataset.hot = String(p > 0.09 && p < 0.86);
      const out = clamp((p - 0.012) / 0.07);
      first.forEach((f, i) => { f.style.opacity = String(1 - out); f.style.transform = `translate3d(0,${-out * (i ? 20 : 46)}px,0)`; f.style.visibility = out > 0.99 ? "hidden" : "visible"; });
      lines.forEach((l, i) => (l.dataset.on = p < LINES[i][0] ? "next" : p < LINES[i][1] ? "now" : "past"));
    };
    const tick = (now: number) => { raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000); last = now; near += ((mx < 0 ? 0 : 1) - near) * (1 - Math.exp(-dt * 6)); paint(dt); };
    const move = (e: PointerEvent) => { const v = (e.clientX - s.x) / s.w; mx = v > -0.15 && v < 1.15 ? clamp(v) : -1; };
    // Every character typed in the address box plays one bar.
    const type = (e: Event) => { if ((e.target as HTMLInputElement).name === "audit") vel[key++ % 7] += 9; };
    measure(); document.fonts?.ready.then(measure);
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(tick); } });
    const ro = new ResizeObserver(measure); ro.observe(pin); ro.observe(slot);
    // The load animation plays first, in CSS. The live version takes over from the same positions.
    const start = setTimeout(() => io.observe(el), scrollY > 10 ? 0 : 1150);
    const early = () => { if (raf === 0) { clearTimeout(start); io.observe(el); } };
    addEventListener("scroll", early, { passive: true, once: true });
    if (fine) addEventListener("pointermove", move, { passive: true });
    document.addEventListener("input", type);
    return () => { clearTimeout(start); io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); removeEventListener("scroll", early); removeEventListener("pointermove", move); document.removeEventListener("input", type); };
  }, []);
  return (
    <section className="hero" id="top" ref={root} data-tone="light">
      <div className="pin">
        <div className="open">
          <div className="slot" aria-hidden="true">{BARS.map((_, n) => <b key={n} style={{ "--n": n, left: `${(MARK_X[n] / MARK) * 100}%`, width: `${(MARK_W[n] / MARK) * 100}%` } as CSSProperties} />)}</div>
          {children}
        </div>
        {beats.map((b) => <p className="beat" key={b} data-on="next">{b.split(" ").map((w, i) => <span className="up" key={i} style={{ "--i": i } as CSSProperties}><span>{w}</span> </span>)}</p>)}
      </div>
    </section>
  );
}
