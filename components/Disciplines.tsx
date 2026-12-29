"use client";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { field } from "@/lib/bars";
import { services } from "@/lib/content";
import { track } from "./progress";
import { Weight } from "./ui";

/** What each service does for the client, in their words. Same order as `services`. */
const PLAIN = ["Fix your website", "Write pages that rank", "Show up on Google Maps", "Get named by AI", "Get others to mention you", "Turn visitors into customers", "See what it earns you"];

/** Seven services, seven bars. Opening one brings its bar up out of the water. */
export function Disciplines() {
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  useEffect(() => { field.pick = on; }, [on]);
  useEffect(() => {
    const bar = (e: Event) => setOn((e as CustomEvent<number>).detail);
    addEventListener("bar", bar);
    const el = root.current!;
    // The bars wait until the list has moved up, so they never stand behind the text.
    const stop = matchMedia("(prefers-reduced-motion: reduce)").matches ? (field.rise = 0.5, () => {}) : track(el, (p) => { field.rise = p; }, () => {
      // First half: the section arrives. Second half: the list leaves and the bars take the screen.
      const top = el.getBoundingClientRect().top / innerHeight;
      return top > 0 ? 0.5 - (top / (innerWidth > 900 ? 0.55 : 0.28)) * 0.5 : 0.5 - top / 1.2;
    });
    return () => { removeEventListener("bar", bar); stop(); };
  }, []);
  return (
    <section className="day" id="services" ref={root} data-window data-stage="day" data-tone="light">
      <div className="in">
        <h2 className="h2"><Weight>What we do.</Weight></h2>
        <ul>
          {services.map((s, i) => (
            <li key={s.slug} data-on={on === i}>
              <h3><button aria-expanded={on === i} aria-controls={`d-${s.slug}`} onClick={() => setOn(i)}>{PLAIN[i]}</button></h3>
              <div className="more" id={`d-${s.slug}`}><div><p>{s.line}</p><Link className="tlink" href={`/services/${s.slug}`}>{s.name} <ArrowRight size={16} weight="bold" aria-hidden="true" /></Link></div></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
