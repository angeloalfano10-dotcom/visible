"use client";
import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { field } from "@/lib/bars";
import { example } from "@/lib/example";
import { track } from "./progress";
import { Weight } from "./ui";

const v = (o: Record<string, string | number>) => o as CSSProperties;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
/** One rolling digit. --d is the digit it shows. */
const Roll = ({ d }: { d: number }) => <span className="roll" style={v({ "--d": d })}><span>{DIGITS.map((n) => <b key={n}>{n}</b>)}</span></span>;

/** The example client: seven bars, seven pieces of work, one ranking that climbs while the sun comes up. */
export function Example() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!, steps = example.steps, rolls = [...el.querySelectorAll<HTMLElement>(".roll")], items = [...el.querySelectorAll<HTMLElement>(".stp")], big = el.querySelector<HTMLElement>(".big")!;
    let at = -1;
    const show = (i: number) => {
      if (i === at) return; at = i;
      const { google, gemini } = steps[i];
      [Math.floor(google / 10), google % 10, gemini].forEach((d, k) => rolls[k].style.setProperty("--d", String(d)));
      big.dataset.one = String(google < 10);
      items.forEach((n, k) => (n.dataset.on = k === i ? "now" : k < i ? "past" : "next"));
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { field.q = 1; show(6); return; }
    return track(el, (p) => { field.q = p; show(Math.min(6, Math.floor(p * 7.4))); });
  }, []);
  const first = example.steps[0], end = example.steps[6];
  return (
    <section className="ex dark" id="example" ref={root} data-window data-stage="case" data-tone="dark">
      <div className="pin">
        <div className="who"><h2 className="h2"><Weight>From page five to the top three.</Weight></h2>
          <p><strong>Example client:</strong> {example.name}, {example.what}. We made this company up to show how a project runs.</p></div>
        <p className="vh">In this example, {example.name} goes from position {first.google} to position {end.google} on Google for &ldquo;{example.search}&rdquo; in six months, and from {first.gemini} to {end.gemini} of 10 Gemini answers that name it.</p>
        <div className="nums" aria-hidden="true">
          <div><div className="big" data-one="false"><i>#</i><Roll d={4} /><Roll d={7} /></div><p>on Google for &ldquo;{example.search}&rdquo;</p></div>
          <div><div className="gem"><Roll d={0} /><i>of 10</i></div><p>Gemini answers name them</p></div>
        </div>
        <ol className="stps">{example.steps.map((s, i) => (
          <li className="stp" key={s.slug} data-on={i ? "next" : "now"}><span>{s.when}</span><h3><Link href={`/services/${s.slug}`}>{s.service}</Link></h3><p>{s.did}</p></li>))}</ol>
      </div>
    </section>
  );
}
