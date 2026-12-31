"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { cols } from "./ui";

/** Going to another page: the seven bars close over the screen, thinnest first, then open on the new page. */
export function Curtain() {
  const el = useRef<HTMLDivElement>(null), router = useRouter(), path = usePathname(), wait = useRef(0);
  useEffect(() => {
    const d = el.current!;
    clearTimeout(wait.current);
    if (d.dataset.s !== "shut") return;
    const t = setTimeout(() => { d.dataset.s = "open"; }, 60), u = setTimeout(() => { d.dataset.s = ""; }, 1000);
    return () => { clearTimeout(t); clearTimeout(u); d.dataset.s = ""; };
  }, [path]);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const on = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin || a.pathname === location.pathname || a.hasAttribute("download")) return;
      e.preventDefault(); e.stopPropagation();
      const d = el.current!; d.dataset.s = "shut";
      router.prefetch(a.pathname);
      setTimeout(() => router.push(a.pathname + a.search + a.hash), 450);
      // Never leave the screen covered if the new page does not come.
      wait.current = window.setTimeout(() => { d.dataset.s = ""; }, 6000);
    };
    document.addEventListener("click", on, true);
    return () => document.removeEventListener("click", on, true);
  }, [router]);
  return <div className="curtain" ref={el} aria-hidden="true">{cols}</div>;
}
