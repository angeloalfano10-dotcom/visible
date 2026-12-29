"use client";
import { useEffect, useRef } from "react";
import { field } from "@/lib/bars";

export function Field() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dead = false, engine: ReturnType<typeof import("./engine").start> | undefined, io: IntersectionObserver | undefined;
    const go = async () => {
      const { start } = await import("./engine");
      if (dead || !host.current) return;
      try {
        engine = start(host.current, host.current.querySelector("canvas")!, matchMedia("(prefers-reduced-motion: reduce)").matches);
      } catch { return; /* No WebGL: the page stands on its own without it. */ }
      const seen = new Set<Element>();
      io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? (seen.add(e.target), (field.stage = (e.target as HTMLElement).dataset.stage as typeof field.stage)) : seen.delete(e.target))); engine?.play(seen.size > 0); });
      document.querySelectorAll("[data-window]").forEach((el) => io!.observe(el));
    };
    // The headline paints first. The scene loads once the browser is free.
    const idle = typeof requestIdleCallback === "function" ? requestIdleCallback(go, { timeout: 900 }) : (setTimeout(go, 200) as unknown as number);
    return () => { dead = true; (typeof cancelIdleCallback === "function" ? cancelIdleCallback : clearTimeout)(idle); io?.disconnect(); engine?.stop(); };
  }, []);
  return <div className="field" ref={host} aria-hidden="true"><canvas /></div>;
}
