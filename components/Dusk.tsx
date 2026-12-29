"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { field } from "@/lib/bars";
import { track } from "./progress";

/** The last part of the page shares one view: dusk, with the bars drawing closer until the contact form. */
export function Dusk({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, last = el.lastElementChild!;
    return track(el, (p) => { field.dusk = p; }, () => 1 - last.getBoundingClientRect().top / (innerHeight * 1.1));
  }, []);
  return <div className="dusk dark" ref={root} data-window data-stage="dusk" data-tone="dark">{children}</div>;
}
