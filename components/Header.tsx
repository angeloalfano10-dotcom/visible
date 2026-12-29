"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Logo, Slats, cols } from "./ui";

const LINKS = [["/services", "Services"], ["/industries", "Industries"], ["/guides", "Guides"], ["/#contact", "Contact"]];

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const h = bar.current!;
    // Sections can sit inside one another: the innermost one under the header decides its colour.
    const all = [...document.querySelectorAll<HTMLElement>("[data-tone]:not(.head)")], seen = new Set<Element>();
    const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); const at = all.filter((s) => seen.has(s)).pop(); if (at) h.dataset.tone = at.dataset.tone; }, { rootMargin: "-35px 0px -90% 0px" });
    all.forEach((s) => io.observe(s));
    // The opening fills the screen with its own colour, so the header stays clear over it.
    const hero = document.querySelector<HTMLElement>(".story");
    let last = scrollY, raf = 0;
    const on = () => { raf ||= requestAnimationFrame(() => { raf = 0; const y = scrollY; h.dataset.solid = String(y > 40 && !(hero && y < hero.offsetHeight - innerHeight + 8)); if (Math.abs(y - last) > 6) { h.dataset.hide = String(y > last && y > 300); last = y; } }); };
    on(); addEventListener("scroll", on, { passive: true });
    return () => { io.disconnect(); removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [path]);
  useEffect(() => {
    if (!open) return;
    bar.current!.dataset.tone = "dark";
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); bar.current!.querySelector<HTMLElement>(".burger")!.focus(); } };
    // Nothing behind the menu can be reached while it covers the page.
    const under = [...document.querySelectorAll<HTMLElement>("main, .foot")]; under.forEach((u) => (u.inert = true));
    addEventListener("keydown", esc);
    return () => { under.forEach((u) => (u.inert = false)); document.body.style.overflow = ""; removeEventListener("keydown", esc); };
  }, [open]);
  const on = (h: string) => (path.startsWith(h) ? ("page" as const) : undefined);
  return (
    <>
      <header className="head" ref={bar} data-tone="light" data-solid="false" data-hide="false">
        <Logo />
        <nav aria-label="Main">{LINKS.map(([h, t]) => <Link key={h} href={h} aria-current={on(h)}><span className="ro"><span>{t}</span></span></Link>)}</nav>
        <Link href="/#audit" className="btn"><Slats />Free audit</Link>
        <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}><span aria-hidden="true"><b /><b /><b /><b /></span></button>
      </header>
      <div className="sheet" id="menu" data-open={open} inert={!open}>
        <div className="cols" aria-hidden="true">{cols}</div>
        {[["/#audit", "Free audit"], ...LINKS].map(([h, t], n) => <Link key={h} href={h} onClick={() => setOpen(false)} style={{ "--n": n } as CSSProperties}>{t}</Link>)}
      </div>
    </>
  );
}
