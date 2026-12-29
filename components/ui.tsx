import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { BARS, GLYPH_N, glyph } from "@/lib/bars";

const v = (o: Record<string, string | number>) => o as CSSProperties;
export const cols = BARS.map((f, n) => <b key={n} style={v({ "--f": f, "--n": n })} />);

/** Headline that gains weight letter by letter. `now` plays on load, otherwise on scroll. */
export function Weight({ children, now }: { children: string; now?: boolean }) {
  let i = 0;
  return (
    <span className={`wt${now ? " now" : ""}`} data-in={now ? undefined : ""}>
      {children.split(" ").map((word, w, all) => (
        <span key={w}>
          <span className="w">{word}<span className="o" aria-hidden="true">{[...word].map((c, k) => <i key={k} data-c={c} style={v({ "--i": i++ })} />)}</span></span>
          {w < all.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}
export const Slats = () => <span className="sl" aria-hidden="true">{cols}</span>;
export function Wipe({ to, down }: { to: string; down?: boolean }) {
  return <div className={`wipe${down ? " down" : ""}`} aria-hidden="true" style={v({ "--to": `var(--${to})` })}>{cols}</div>;
}
export const Cover = () => <span className="cov" aria-hidden="true">{cols}</span>;
export function Glyph({ kind, live }: { kind: string; live?: boolean }) {
  return <div className={`gl${live ? " live" : ""}`} aria-hidden="true">{Array.from({ length: GLYPH_N }, (_, n) => <b key={n} className={n === GLYPH_N - 1 ? "c" : undefined} style={v({ "--h": glyph(kind, n), "--n": n, "--f": BARS[n] })} />)}</div>;
}
const X = [0, 6.5, 13.5, 21.5, 30.5, 40.5, 52], W = [1.2, 2, 3, 4.2, 5.5, 7, 8.5];
/** The logo's bars, drawn by the page itself. The 3D slabs take over in the same place once they load. */
export function Mark() {
  return <div className="markbox" aria-hidden="true">{X.map((x, n) => <i key={n} style={v({ left: `${(x / 60.5) * 100}%`, width: `${(W[n] / 60.5) * 100}%`, "--n": n })} />)}</div>;
}
export function Logo() {
  return <Link href="/" className="logo" aria-label="Visible, home"><svg viewBox="0 0 60.5 36" aria-hidden="true">{X.map((x, n) => <rect key={n} x={x} width={W[n]} height="36" style={v({ "--n": n })} />)}</svg>Visible</Link>;
}
export function Btn({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="btn"><Slats />{children}</Link>;
}
export function Faqs({ items }: { items: { q: string; a: string }[] }) {
  return <div>{items.map((f) => <details className="q" key={f.q}><summary><h3 style={{ font: "inherit", letterSpacing: "inherit" }}>{f.q}</h3><span className="bars" aria-hidden="true"><b /><b /><b /></span></summary><p>{f.a}</p></details>)}</div>;
}
