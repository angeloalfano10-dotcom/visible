import type { CSSProperties } from "react";
import { FIGS } from "@/lib/bars";

/** A drawing made of the seven bars. `on` draws it; without it, the bars wait on one line. */
export function Fig({ n, on, className = "" }: { n: number; on?: boolean; className?: string }) {
  return <div className={`fig ${className}`} data-on={on === undefined ? undefined : on} data-in={on === undefined ? "" : undefined} aria-hidden="true">{FIGS[n % 7].map(([x, y, w, h], i) => <b key={i} className={h > w ? "v" : undefined} style={{ "--x": x, "--y": y, "--w": w, "--h": h, "--n": i } as CSSProperties} />)}</div>;
}
