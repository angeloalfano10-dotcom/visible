"use client";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { Check } from "@phosphor-icons/react/dist/ssr/Check";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BARS, field } from "@/lib/bars";
import { services } from "@/lib/content";
import { scroll } from "@/lib/scroll";
import { track } from "./progress";

/** What each service does for the client, in their words. Same order as `services`. */
const PLAIN = ["We fix your website.", "We write pages that rank.", "We put you on Google Maps.", "We get AI to name you.", "We get others to mention you.", "We turn visitors into customers.", "We show what it earns you."];
/** Scroll distance per service, as a share of the screen. */
const STEP = 0.7;

/**
 * What we do, one service at a time: a walk past the seven bars from late morning to late afternoon.
 * One swipe or wheel turn moves one service, so none can be skipped. Scroll snapping stops a fast
 * fling at the first service; from there each swipe is handled here.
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
  useEffect(() => {
    const el = root.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;
    const high = () => el.querySelector<HTMLElement>(".pin")!.offsetHeight;
    let at = 0;
    const stop = track(el, (p) => { field.s = p * 6; const i = Math.round(field.s); if (i !== at) { at = i; field.pick = i; setOn(i); } });
    const bar = (e: Event) => go((e as CustomEvent<number>).detail);
    addEventListener("bar", bar);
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
      const r = el.getBoundingClientRect(), h = high();
      held = e.touches.length === 1 && r.top < 0.9 * h && r.bottom > 0.1 * h; moved = false; y0 = e.touches[0].clientY;
      if (performance.now() > busy) from = r.top > 2 ? -1 : r.bottom < h - 2 ? 7 : Math.max(0, Math.min(6, Math.round(-r.top / h / STEP)));
    };
    const drag = (e: TouchEvent) => {
      if (!held || e.touches.length > 1) return;
      const way = Math.sign(y0 - e.touches[0].clientY);
      if (!moved && ((from < 0 && way < 0) || (from > 6 && way > 0))) { held = false; return; } // swiping away: leave it to the browser
      if (e.cancelable) e.preventDefault();
      const d = y0 - e.touches[0].clientY;
      if (moved || Math.abs(d) < 22 || performance.now() < busy) return;
      moved = true; busy = performance.now() + 480; from += Math.sign(d); go(from);
    };
    addEventListener("touchstart", down, { passive: true }); addEventListener("touchmove", drag, { passive: false });
    return () => { removeEventListener("touchstart", down); removeEventListener("touchmove", drag); stop(); removeEventListener("bar", bar); removeEventListener("wheel", wheel, { capture: true }); };
  }, []);
  return (
    <section className="day dark" id="services" ref={root} data-window data-stage="day" data-tone="dark">
      {services.map((s, i) => <i className="snap" key={s.slug} style={{ top: `${i * STEP * 100}svh` }} aria-hidden="true" />)}
      <div className="pin">
        <h2 className="h2">What we do</h2>
        <ul className="svc">
          {services.map((s, i) => (
            <li key={s.slug} data-on={i === on ? "now" : i < on ? "past" : "next"}>
              <h3>{PLAIN[i].split(" ").map((w, k) => <span className="up" key={k} style={{ "--i": k } as CSSProperties}><span>{w}</span> </span>)}</h3>
              <p>{s.line}</p>
              <ul className="got" aria-label="What you get">{s.get.map((g, k) => <li key={g} style={{ "--i": k } as CSSProperties}><Check size={18} weight="bold" aria-hidden="true" />{g}</li>)}</ul>
              <Link className="tlink" href={`/services/${s.slug}`}>More on {s.name} <ArrowRight size={16} weight="bold" aria-hidden="true" /></Link>
            </li>
          ))}
        </ul>
        <div className="keys7" role="group" aria-label="Choose a service">{services.map((s, i) => <button key={s.slug} aria-label={s.name} aria-current={i === on} onClick={() => go(i, true)} style={{ "--f": BARS[i], "--n": i } as CSSProperties}><b /></button>)}</div>
      </div>
    </section>
  );
}
