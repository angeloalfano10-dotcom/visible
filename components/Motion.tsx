"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { scroll } from "@/lib/scroll";

/** Site-wide behaviour that needs no React state: smooth scroll, reveals, buttons, headline weight. */
export function Motion() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop = () => {}, dead = false;
    import("lenis").then(({ default: Lenis }) => {
      if (dead) return;
      // Wheel scrolling is eased. On touch, Lenis keeps the phone's own momentum and handles jumps to sections.
      const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, anchors: { duration: 1.4 }, autoRaf: true });
      scroll.lenis = lenis;
      stop = () => { scroll.lenis = null; lenis.destroy(); };
    });
    return () => { dead = true; stop(); };
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
    // The name at the very foot of the page can never rise past the line above, so it has its own.
    const low = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); low.disconnect(); } }), { threshold: 0.35 });
    const watch = (root: ParentNode) => root.querySelectorAll("[data-in]:not(.in)").forEach((el) => (el.matches(".giant") ? low : io).observe(el));
    watch(document);
    const mo = new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n instanceof HTMLElement) { if (n.matches("[data-in]")) io.observe(n); watch(n); wake(n); } })));
    mo.observe(document.body, { childList: true, subtree: true });

    // Moving pictures only run while they are on screen.
    const story = document.querySelector(".story"), past = new IntersectionObserver(([e]) => e.target.toggleAttribute("data-rest", !e.isIntersecting));
    if (story) past.observe(story);
    const live = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("on", e.isIntersecting)), { rootMargin: "0px 0px -10% 0px" });
    const wake = (root: ParentNode) => root.querySelectorAll("[data-live]").forEach((el) => live.observe(el));
    wake(document);
    const over = (e: PointerEvent) => {
      const b = (e.target as Element).closest?.<HTMLElement>(".btn,.six li");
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
      const pic = document.querySelector<HTMLElement>(".bento a:hover .pic, .show:hover .pic");
      if (pic) { const r = pic.getBoundingClientRect(); pic.style.setProperty("--mx", ((mx - r.left) / r.width - 0.5).toFixed(3)); pic.style.setProperty("--my", ((my - r.top) / r.height - 0.5).toFixed(3)); }
      const near = document.querySelectorAll<HTMLElement>("main .btn");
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
    return () => { io.disconnect(); mo.disconnect(); live.disconnect(); past.disconnect(); low.disconnect(); document.removeEventListener("pointerover", over); removeEventListener("pointermove", move); removeEventListener("resize", measure); clearTimeout(ready); cancelAnimationFrame(raf); };
  }, [path]);
  return null;
}
