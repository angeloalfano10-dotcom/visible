"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { field } from "@/lib/bars";
import { track } from "./progress";

type Engine = ReturnType<typeof import("./engine").start>;

/** The scene behind every page. It stays alive between pages, so a link is a camera move, not a reload. */
export function Field() {
  const host = useRef<HTMLDivElement>(null), engine = useRef<Engine | null>(null), path = usePathname();
  useEffect(() => {
    let dead = false;
    const go = async () => {
      const { start } = await import("./engine");
      if (dead || !host.current) return;
      try { engine.current = start(host.current, host.current.querySelector("canvas")!, matchMedia("(prefers-reduced-motion: reduce)").matches); } catch { /* No WebGL: a still of the scene stands in. */ }
    };
    // The headline paints first. The scene loads once the browser is free.
    const idle = typeof requestIdleCallback === "function" ? requestIdleCallback(go, { timeout: 900 }) : (setTimeout(go, 200) as unknown as number);
    return () => { dead = true; (typeof cancelIdleCallback === "function" ? cancelIdleCallback : clearTimeout)(idle); engine.current?.stop(); engine.current = null; };
  }, []);
  useEffect(() => {
    const root = document.documentElement, page = document.querySelector<HTMLElement>("[data-stage=page]"), seen = new Set<Element>();
    field.word = ""; field.scan = null;
    if (page) { field.title = page.dataset.word ?? ""; field.shot = Number(page.dataset.shot ?? 0); field.time = (page.dataset.time ?? "noon") as typeof field.time; field.scroll = 0; }
    const stage = (s: string) => { field.stage = s as typeof field.stage; root.dataset.sky = s === "page" ? field.time : s; engine.current?.still(); };
    stage(page ? "page" : "hero");
    const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); engine.current?.play(seen.size > 0); });
    document.querySelectorAll("[data-window]").forEach((el) => io.observe(el));
    // The scene changes when the middle of the screen crosses into the next part of the page.
    const line = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) stage((e.target as HTMLElement).dataset.stage!); }), { rootMargin: "-50% 0px -49.9% 0px" });
    document.querySelectorAll("[data-stage]").forEach((el) => line.observe(el));
    const stop = page && track(page, (p) => { field.scroll = p; if (matchMedia("(prefers-reduced-motion: reduce)").matches) engine.current?.still(); });
    return () => { io.disconnect(); line.disconnect(); if (stop) stop(); };
  }, [path]);
  return <div className="field" ref={host} aria-hidden="true"><canvas /></div>;
}
