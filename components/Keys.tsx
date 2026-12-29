"use client";
import { useEffect, useRef } from "react";
import { cols } from "./ui";

/** The seven bars along the foot of a section. They breathe, and part around the pointer. */
export function Keys() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = el.current!, host = box.parentElement!, bars = [...box.children] as HTMLElement[];
    if (matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const move = (e: PointerEvent) => bars.forEach((b) => { const r = b.getBoundingClientRect(), x = Math.max(r.left - e.clientX, e.clientX - r.right, 0); b.style.transform = `scaleY(${(1 + 0.9 * Math.exp(-((x / (innerWidth * 0.12)) ** 2))).toFixed(3)})`; });
    const rest = () => bars.forEach((b) => (b.style.transform = ""));
    host.addEventListener("pointermove", move); host.addEventListener("pointerleave", rest);
    return () => { host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", rest); };
  }, []);
  return <div className="kb" data-live="" ref={el} aria-hidden="true">{cols}</div>;
}
