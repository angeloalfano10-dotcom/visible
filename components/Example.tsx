"use client";
import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { MARK, MARK_W, MARK_X } from "@/lib/bars";
import { example } from "@/lib/example";
import { track } from "./progress";
import { Weight } from "./ui";

const v = (o: Record<string, string | number>) => o as CSSProperties;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
/** One rolling digit. --d is the digit it shows. */
const Roll = ({ d }: { d: number }) => <span className="roll" style={v({ "--d": d })}><span>{DIGITS.map((n) => <b key={n}>{n}</b>)}</span></span>;

/** The example project: seven bars, seven pieces of work, one ranking that climbs. */
export function Example() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!, steps = example.steps, rolls = [...el.querySelectorAll<HTMLElement>(".roll")], items = [...el.querySelectorAll<HTMLElement>(".stp")], big = el.querySelector<HTMLElement>(".big")!, bars = [...el.querySelectorAll<HTMLElement>(".chart b")];
    const grow = (q: number) => bars.forEach((b, i) => { const t = Math.max(0, Math.min(1, q * 7.4 - i + (i ? 0 : 1))); b.style.transform = `scaleY(${(0.012 + (steps[i].h / 4.4 - 0.012) * t * t * (3 - 2 * t)).toFixed(4)})`; });
    let at = -1;
    const show = (i: number) => {
      if (i === at) return; at = i;
      const { google, gemini } = steps[i];
      [Math.floor(google / 10), google % 10, gemini].forEach((d, k) => rolls[k].style.setProperty("--d", String(d)));
      big.dataset.one = String(google < 10);
      bars.forEach((n, k) => (n.dataset.hot = String(k === i)));
      items.forEach((n, k) => (n.dataset.on = k === i ? "now" : k < i ? "past" : "next"));
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { grow(1); show(6); return; }
    return track(el, (p) => { grow(p); show(Math.min(6, Math.floor(p * 7.4))); });
  }, []);
  const first = example.steps[0], end = example.steps[6];
  return (
    <section className="ex" id="example" ref={root} data-tone="light">
      <div className="pin">
        <div className="chart" data-in="" aria-hidden="true">{MARK_X.map((x, n) => <i key={n} style={v({ left: `${(x / MARK) * 100}%`, width: `${(MARK_W[n] / MARK) * 100}%`, "--h": example.steps[n].h / 4.4, "--n": n })} />)}{MARK_X.map((x, n) => <b key={n} style={v({ left: `${(x / MARK) * 100}%`, width: `${(MARK_W[n] / MARK) * 100}%` })} />)}</div>
        <div className="who"><h2 className="h2"><Weight>From page five to the top three.</Weight></h2>
          <p><strong>Example:</strong> holiday villas in Limassol. The numbers are made up to show how a project runs.</p></div>
        <p className="vh">In this example, a holiday villa company goes from position {first.google} to position {end.google} on Google for &ldquo;{example.search}&rdquo; in six months, and from {first.gemini} to {end.gemini} of 10 Gemini answers that name it.</p>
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
