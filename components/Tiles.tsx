import Link from "next/link";
import type { CSSProperties } from "react";
import { Art } from "./Art";
import { Slats } from "./ui";

export type Tile = { href: string; title: string; line?: string; kind?: string; asks?: string[] };
/** Touching picture tiles. The one way the site shows a choice of pages. */
export function Tiles({ items, as: H = "h3" }: { items: Tile[]; as?: "h2" | "h3" }) {
  return <ul className={`bento b${items.length}`}>{items.map((t, i) => <li key={t.href} className={`c${i % 7}`} data-in="" style={{ "--d": i % 3 } as CSSProperties}><Link href={t.href}><H>{t.title}</H>{t.line && <p>{t.line}</p>}<Art kind={t.kind} asks={t.asks} /></Link></li>)}</ul>;
}
const h = (n: number, s: number) => (0.22 + 0.78 * Math.abs(Math.sin((n + 1) * (s + 1.3)))).toFixed(2);
/** What the work is made of: one title and one sentence each. Bars fill the tile under the pointer. */
export function Six({ items }: { items: { t: string; d: string }[] }) {
  return <ul className={`six n${items.length}`}>{items.map((x, i) => <li key={x.t} data-in="" style={{ "--d": i % 3 } as CSSProperties}><Slats /><span className="mini" aria-hidden="true">{Array.from({ length: 7 }, (_, n) => <b key={n} style={{ "--h": h(n, i), "--n": n, "--f": n + 1 } as CSSProperties} />)}</span><h3>{x.t}</h3><p>{x.d}</p></li>)}</ul>;
}
const Draw = ({ no }: { no?: boolean }) => <svg viewBox="0 0 24 24" width={26} height={26} aria-hidden="true"><path d={no ? "M6 6 18 18M18 6 6 18" : "M4 12.5 9.5 18 20 6.5"} pathLength={1} /></svg>;
export function Pair({ signs, get }: { signs: string[]; get: string[] }) {
  return <div className="duo">{([["Signs you need it", signs, true], ["What you receive", get, false]] as const).map(([t, xs, no]) => <section key={t}><h2>{t}</h2><ul>{xs.map((x, i) => <li key={x} data-in="" style={{ "--d": i * 2 } as CSSProperties}><Draw no={no} />{x}</li>)}</ul></section>)}</div>;
}
/** A paragraph that lights up word by word as it is scrolled into reading height. */
export const Lit = ({ children }: { children: string }) => <section className="lit" data-tone="light"><p>{children.split(" ").map((w, i) => <span key={i}><span>{w}</span> </span>)}</p></section>;
