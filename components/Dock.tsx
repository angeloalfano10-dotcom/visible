"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Slats } from "./ui";

/** On a phone the header has no room for a button, so the two ways in stay at the foot of the screen. */
export function Dock() {
  const path = usePathname();
  const [on, set] = useState(false);
  useEffect(() => {
    set(false);
    // It stays away while there is already an address box or a form to use.
    const seen = new Set<Element>(), show = () => set(!seen.size && scrollY > innerHeight * 0.6);
    const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); show(); }, { rootMargin: "-64px 0px" });
    document.querySelectorAll(".story, #audit, #check, .form, .foot").forEach((el) => io.observe(el));
    addEventListener("scroll", show, { passive: true });
    return () => { io.disconnect(); removeEventListener("scroll", show); };
  }, [path]);
  return (
    <nav className="dock" aria-label="Start here" data-on={on} inert={!on}>
      <Link href="/#audit">Free audit</Link>
      <Link href="/#contact" className="btn"><Slats />Get a price</Link>
    </nav>
  );
}
