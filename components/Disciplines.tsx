"use client";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { Check } from "@phosphor-icons/react/dist/ssr/Check";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BARS, FIGS } from "@/lib/bars";
import { services } from "@/lib/content";
import { scroll } from "@/lib/scroll";
import { Fig } from "./Fig";
import { track } from "./progress";

/** What each service does for the client, in their words. Same order as `services`. */
const PLAIN = ["We fix your website.", "We write pages that rank.", "We put you on Google Maps.", "We get AI to name you.", "We get others to mention you.", "We turn visitors into customers.", "We show what it earns you."];
/** Scroll distance per service, as a share of the screen. */
const STEP = 0.7;

/**
 * What we do: the logo's seven bars, one of them open. One swipe or wheel turn closes a bar and opens
 * the next, so none can be skipped. Bars already read stay lit. Side by side on wide screens, stacked
 * on phones. Scroll snapping stops a fast fling at the first bar; from there swipes are handled here.
 */
export function Disciplines() {
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  const go = (i: number, quick = false) => {
    const el = root.current!, touch = matchMedia("(pointer: coarse)").matches;
    // Measured on the pinned panel, which keeps its height when a phone's address bar hides.
    const h = el.querySelector<HTMLElement>(".pin")!.offsetHeight, top = el.getBoundingClientRect().top + scrollY;
    const y = i < 0 ? top - 0.6 * h : i > 6 ? top + el.offsetHeight : top + i * STEP * h;
    if (touch) return scrollTo({ top: y, behavior: "smooth" });
    if (scroll.lenis) scroll.lenis.scrollTo(y, { duration: quick ? 0.9 : 1.15, lock: true, force: true }); else scrollTo({ top: y });
  };
  /** Stacked on a phone the closed bars are thin, so a tap anywhere on the stack opens the nearest one. */
  const tap = (e: React.MouseEvent) => {
    const box = e.currentTarget;
    if (box.clientWidth > 860 || (e.target as Element).closest("a,button,.svc>li")) return;
    const gaps = [...box.querySelectorAll(":scope>b")].map((b) => { const r = b.getBoundingClientRect(); return Math.max(r.top - e.clientY, e.clientY - r.bottom, 0); });
    const i = gaps.indexOf(Math.min(...gaps));
    if (i !== on) go(i, true);
  };
  useEffect(() => {
    const el = root.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;
    const high = () => el.querySelector<HTMLElement>(".pin")!.offsetHeight;
    const acc = el.querySelector<HTMLElement>(".acc")!, bars = [...acc.querySelectorAll<HTMLElement>(":scope>b")], panels = [...acc.querySelectorAll<HTMLElement>(".svc>li")], keys = [...acc.querySelectorAll<HTMLElement>(".key")];
    const one = [...acc.querySelectorAll<HTMLElement>(".one b")], boxes = panels.map((n) => n.querySelector<HTMLElement>(".fig")!);
    let box: { x: number; y: number; s: number }[] = [];
    acc.classList.add("live");
    let at = 0, pos = 0, side = true, len = 0, gap = 0, thin: number[] = [], free = 0;
    const px = (n: number) => `${n.toFixed(2)}px`;
    const draw = () => {
      const a = Math.min(5, Math.floor(pos)), f = pos - a, t = f * f * (3 - 2 * f);
      let x = 0;
      bars.forEach((b, i) => {
        const open = i === a ? 1 - t : i === a + 1 ? t : 0, w = thin[i] + free * open;
        b.style.transform = side ? `translate3d(${px(x)},0,0) scaleX(${(w / 100).toFixed(4)})` : `translate3d(0,${px(x)},0) scaleY(${(w / 100).toFixed(4)})`;
        keys[i].style.transform = side ? `translate3d(${px(x + w / 2 - 16)},0,0)` : `translate3d(0,${px(x + w / 2 - 12)},0)`;
        panels[i].style.opacity = Math.max(0, Math.min(1, (open - 0.85) / 0.13)).toFixed(3);
        x += w + gap;
      });
      // One drawing for all seven services: its bars travel from each picture into the next.
      one.forEach((b, i) => {
        const e = Math.max(0, Math.min(1, f * 1.5 - (i / 6) * 0.5)), m = e * e * (3 - 2 * e), A = FIGS[a][i], B = FIGS[a + 1][i], p = box[a], q = box[a + 1];
        const at = (k: number) => A[k] + (B[k] - A[k]) * m, s = p.s + (q.s - p.s) * m;
        b.style.transform = `translate3d(${px(p.x + (q.x - p.x) * m + (at(0) * s) / 100)},${px(p.y + (q.y - p.y) * m + (at(1) * s) / 100)},0) scale(${((at(2) * s) / 1e4).toFixed(4)},${((at(3) * s) / 1e4).toFixed(4)})`;
      });
    };
    const measure = () => {
      side = acc.offsetWidth > 860; len = side ? acc.offsetWidth : acc.offsetHeight; gap = side ? 14 : len < 540 ? 8 : 13;
      thin = BARS.map((f) => (side ? 5 + f * 4.4 : 3 + f * 1.5)); free = len - 6 * gap - thin.reduce((m, n) => m + n);
      let x = 0;
      panels.forEach((n, i) => { const w = thin[i] + free; n.style.cssText = side ? `left:${px(x)};width:${px(w)};top:0;bottom:0` : `top:${px(x)};height:${px(w)};left:0;right:0`; x += thin[i] + gap; });
      const o = acc.getBoundingClientRect();
      box = boxes.map((n) => { const r = n.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, s: r.width }; });
      draw();
    };
    const ro = new ResizeObserver(measure); ro.observe(acc); measure();
    const stop = track(el, (p) => { pos = p * 6; draw(); const i = Math.round(pos); if (i !== at) { at = i; setOn(i); } });
    let inside = false, until = 0, last = 0, target = 0;
    const wheel = (e: WheelEvent) => {
      const r = el.getBoundingClientRect(), now = performance.now(), dir = Math.sign(e.deltaY);
      if (e.ctrlKey || !dir) return;
      const pinned = r.top <= 2 && r.bottom >= innerHeight - 2;
      if (!pinned) { inside = false; last = now; return; }
      const fresh = now - last > 140; last = now;
      if (now < until) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (!inside) { inside = true; target = dir > 0 ? 0 : 6; }
      else {
        target = Math.round(-r.top / high() / STEP);
        if (!fresh && Math.abs(e.deltaY) < 60) { e.preventDefault(); e.stopImmediatePropagation(); return; } // the tail of the last swipe
        if (target + dir < 0 || target + dir > 6) return; // done: let the page move on
        target += dir;
      }
      e.preventDefault(); e.stopImmediatePropagation(); until = now + 950; go(target);
    };
    addEventListener("wheel", wheel, { passive: false, capture: true });
    // Touch: any swipe, short or hard, moves exactly one service. Past the last one the page carries on.
    let y0 = 0, held = false, moved = false, from = 0, busy = 0;
    // Starting a swipe just outside counts too: the first one in lands on the nearest end.
    const down = (e: TouchEvent) => {
      roam = false; pen = 0;
      const r = el.getBoundingClientRect(), h = high();
      held = e.touches.length === 1 && r.top < 0.9 * h && r.bottom > 0.1 * h; moved = false; y0 = e.touches[0].clientY;
      if (performance.now() > busy) from = r.top > 2 ? -1 : r.bottom < h - 2 ? 7 : Math.max(0, Math.min(6, Math.round(-r.top / h / STEP)));
    };
    const drag = (e: TouchEvent) => {
      roam = !held;
      if (!held || e.touches.length > 1) return;
      const way = Math.sign(y0 - e.touches[0].clientY);
      if (!moved && ((from < 0 && way < 0) || (from > 6 && way > 0))) { held = false; roam = true; return; } // swiping away: leave it to the browser
      if (e.cancelable) e.preventDefault();
      const d = y0 - e.touches[0].clientY;
      if (moved || Math.abs(d) < 22 || performance.now() < busy) return;
      moved = true; busy = performance.now() + 480; from += Math.sign(d); go(from);
    };
    // A hard fling from further away must not carry past the first (or last) service: catch it there.
    let roam = false, side0 = 0, pen = 0, stay = 0;
    const glide = () => {
      if (performance.now() < pen) { if (Math.abs(scrollY - stay) > 1) scrollTo({ top: stay, behavior: "instant" }); return; } // what is left of the fling
      const r = el.getBoundingClientRect(), h = high(), now = r.top > 2 ? -1 : r.bottom < h - 2 ? 1 : 0, was = side0; side0 = now;
      if (!roam || !was || now === was) return;
      roam = false; side0 = 0; pen = performance.now() + 420; busy = pen;
      stay = Math.round(r.top + scrollY + (was < 0 ? 0 : 6 * STEP * h));
      scrollTo({ top: stay, behavior: "instant" });
    };
    addEventListener("scroll", glide, { passive: true });
    addEventListener("touchstart", down, { passive: true }); addEventListener("touchmove", drag, { passive: false });
    return () => { removeEventListener("scroll", glide); removeEventListener("touchstart", down); removeEventListener("touchmove", drag); stop(); ro.disconnect(); acc.classList.remove("live"); removeEventListener("wheel", wheel, { capture: true }); };
  }, []);
  return (
    <section className="day dark" id="services" ref={root} data-tone="dark">
      {services.map((s, i) => <i className="snap" key={s.slug} style={{ top: `${i * STEP * 100}svh` }} aria-hidden="true" />)}
      <div className="pin">
        <h2 className="h2">What we do</h2>
        <div className="acc" onClick={tap}>
          {services.map((s, i) => <b key={s.slug} data-on={i === on ? "now" : i < on ? "past" : "next"} aria-hidden="true" />)}
          <ul className="svc">
            {services.map((s, i) => (
              <li key={s.slug} data-on={i === on ? "now" : i < on ? "past" : "next"}>
                <Fig n={i} on={i === on} />
                <div>
                  <h3>{PLAIN[i].split(" ").map((w, k) => <span className="up" key={k} style={{ "--i": k } as CSSProperties}><span>{w}</span> </span>)}</h3>
                  <p>{s.line}</p>
                  <ul className="got" aria-label="What you get">{s.get.map((g, k) => <li key={g} style={{ "--i": k } as CSSProperties}><Check size={18} weight="bold" aria-hidden="true" />{g}</li>)}</ul>
                  <Link className="tlink" href={`/services/${s.slug}`}>More on {s.name} <ArrowRight size={16} weight="bold" aria-hidden="true" /></Link>
                </div>
              </li>
            ))}
          </ul>
          <div className="one" aria-hidden="true">{BARS.map((f) => <b key={f} />)}</div>
          <div role="group" aria-label="Choose a service">{services.map((s, i) => <button className="key" key={s.slug} aria-label={s.name} aria-current={i === on} onClick={() => go(i, true)} />)}</div>
        </div>
      </div>
    </section>
  );
}
