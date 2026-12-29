/** The brand's bar progression, straight from the identity kit. */
export const BARS = [1, 1.7, 2.5, 3.4, 4.5, 5.8, 7.1];
/** The seven services, as words short enough to stand on the horizon. */
export const WORDS = ["website", "content", "local", "answers", "mentions", "sales", "results"];
/** Kept off React on purpose: the WebGL loop reads this every frame. */
export const field = {
  ping: 0,
  /** Scroll progress: opening, example, last part of the home page, and any inner page. */
  p: 0, q: 0, dusk: 0, scroll: 0,
  /** "What we do": exact position (0 to 6) and the service it belongs to. */
  s: 0, pick: 0,
  /** The audit: which question is being asked, live scores once it runs, and the address being typed. */
  ask: 0, scan: null as number[] | null, word: "",
  /** Inner pages: the word on the horizon, the camera position (0 to 6) and the time of day. */
  title: "", shot: 0, time: "noon" as "noon" | "gold" | "night",
  stage: "hero" as "hero" | "day" | "case" | "audit" | "dusk" | "page",
};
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
