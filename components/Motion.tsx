"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Site-wide behaviour that needs no React state: smooth scroll, reveals, buttons, headline weight. */
export function Motion() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(pointer: coarse)").matches) return;
    let stop = () => {}, dead = false;
    Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]).then(([{ default: Lenis }, { gsap }, { ScrollTrigger }]) => {
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ lerp: 0.12, anchors: { offset: -70 } });
      (window as unknown as { __lenis?: unknown }).__lenis = lenis;
      const tick = (t: number) => lenis.raf(t * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
      stop = () => { gsap.ticker.remove(tick); lenis.destroy(); };
    });
    return () => { dead = true; stop(); };
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
    const watch = (root: ParentNode) => root.querySelectorAll("[data-in]:not(.in)").forEach((el) => io.observe(el));
    watch(document);
    const mo = new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n instanceof HTMLElement) { if (n.matches("[data-in]")) io.observe(n); watch(n); } })));
    mo.observe(document.body, { childList: true, subtree: true });

    const over = (e: PointerEvent) => {
      const b = (e.target as Element).closest?.<HTMLElement>(".btn");
      if (!b || (e.relatedTarget instanceof Node && b.contains(e.relatedTarget))) return;
      const r = b.getBoundingClientRect();
      b.dataset.side = e.clientX > r.left + r.width / 2 ? "r" : "l";
    };
    document.addEventListener("pointerover", over);
    const fine = matchMedia("(pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    let letters: { el: HTMLElement; x: number; y: number }[] = [], raf = 0, mx = 0, my = 0;
    const title = document.querySelector<HTMLElement>(".wt.now");
    const measure = () => { letters = [...document.querySelectorAll<HTMLElement>(".wt.now i")].map((el) => { const r = el.getBoundingClientRect(); return { el, x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY }; }); };
    const paint = () => {
      raf = 0;
      const near = document.querySelectorAll<HTMLElement>(".btn.mag");
      near.forEach((b) => { const r = b.getBoundingClientRect(), dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2); b.style.translate = Math.abs(dx) < r.width / 2 + 40 && Math.abs(dy) < r.height / 2 + 40 ? `${dx * 0.14}px ${dy * 0.22}px` : ""; });
      if (letters.length && scrollY < innerHeight) for (const l of letters) {
        const d = Math.hypot(mx + scrollX - l.x, my + scrollY - l.y);
        l.el.style.setProperty("--p", Math.max(0, 1 - d / 190).toFixed(2));
      }
    };
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(paint); };
    let ready = 0;
    if (fine) {
      addEventListener("pointermove", move, { passive: true });
      if (title) ready = window.setTimeout(() => { measure(); document.querySelectorAll(".wt.now").forEach((t) => t.classList.add("near")); addEventListener("resize", measure); }, 2300);
    }
    return () => { io.disconnect(); mo.disconnect(); document.removeEventListener("pointerover", over); removeEventListener("pointermove", move); removeEventListener("resize", measure); clearTimeout(ready); cancelAnimationFrame(raf); };
  }, [path]);
  return null;
}
