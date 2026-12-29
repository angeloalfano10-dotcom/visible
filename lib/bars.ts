/** The brand's bar progression, straight from the identity kit. */
export const BARS = [1, 1.7, 2.5, 3.4, 4.5, 5.8, 7.1];
/** Kept off React on purpose: the WebGL loop reads this every frame. */
export const field = { ping: 0, p: 0, q: 0, /** Which service is open. */ pick: 0, /** How far the day section, and the dusk part of the page, have come in. */ rise: 0, dusk: 0, stage: "hero" as "hero" | "day" | "case" | "dusk" };
export type GlyphKind = "scan" | "rise" | "pulse" | "wave" | "steps" | "funnel" | "chart" | "noise";
export const GLYPH_N = 7;
export function glyph(kind: string, i: number): number {
  const t = i / (GLYPH_N - 1);
  const n = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
  const v = kind === "scan" ? (i % 3 === 0 ? 1 : 0.18 + n * 0.22)
    : kind === "rise" ? 0.08 + 0.92 * t ** 1.7
    : kind === "pulse" ? 0.08 + 0.92 * Math.exp(-((t - 0.5) ** 2) / 0.018)
    : kind === "wave" ? 0.14 + 0.86 * Math.abs(Math.sin(t * 9.4) * Math.sin(t * Math.PI))
    : kind === "steps" ? 0.14 + 0.86 * (Math.floor(t * 4.99) / 4)
    : kind === "funnel" ? 0.1 + 0.9 * (1 - t) ** 1.4
    : kind === "chart" ? 0.12 + 0.6 * t ** 1.3 + n * 0.22 + (i === GLYPH_N - 1 ? 0.2 : 0)
    : 0.08 + n * 0.8;
  return Math.round(Math.min(1, v) * 1000) / 1000;
}
