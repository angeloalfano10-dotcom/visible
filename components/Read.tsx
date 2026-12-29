"use client";
import { useEffect, useRef } from "react";
import { cols } from "./ui";

/** Contents of an article. The seven bars fill as it is read, and the current part is marked. */
export function Read({ parts }: { parts: [string, string][] }) {
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    const box = el.current!, art = document.querySelector<HTMLElement>(".article")!, bars = [...box.querySelectorAll<HTMLElement>(".fill b")], links = [...box.querySelectorAll("a")], heads = parts.map(([id]) => document.getElementById(id)!);
    let raf = 0;
    const paint = () => { raf = 0; const r = art.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * 0.6 - r.top) / r.height)); bars.forEach((b, i) => (b.style.transform = `scaleY(${Math.max(0.08, Math.min(1, p * 7 - i)).toFixed(3)})`)); const at = heads.findLastIndex((h) => h.getBoundingClientRect().top < innerHeight * 0.4); links.forEach((a, i) => (a.dataset.now = String(i === at))); };
    const on = () => { raf ||= requestAnimationFrame(paint); };
    paint(); addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [parts]);
  return <nav className="read" ref={el} aria-label="On this page"><span className="fill" aria-hidden="true">{cols}</span>{parts.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}</nav>;
}
