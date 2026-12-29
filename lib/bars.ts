/** The brand's bar progression, straight from the identity kit. */
export const BARS = [1, 1.7, 2.5, 3.4, 4.5, 5.8, 7.1];
/** The same progression closed up edge to edge: where each band starts and how wide it is, in percent. */
const SUM = BARS.reduce((a, b) => a + b);
export const BAND_W = BARS.map((b) => (b / SUM) * 100), BAND_X = BARS.map((_, i) => (BARS.slice(0, i).reduce((a, b) => a + b, 0) / SUM) * 100);
/** The logo itself: where each bar starts and how wide it is, in a mark 60.5 wide. */
export const MARK_X = [0, 6.5, 13.5, 21.5, 30.5, 40.5, 52], MARK_W = [1.2, 2, 3, 4.2, 5.5, 7, 8.5], MARK = 60.5;

type Rect = [x: number, y: number, w: number, h: number];
/** One drawing per service, each made of the same seven bars. The last bar is the cobalt one: the client. Percent of the box. */
export const FIGS: Rect[][] = [
  // A page, put back in order
  [[0, 0, 100, 7], [0, 15, 47, 45], [55, 15, 45, 7], [55, 29, 45, 7], [55, 43, 31, 7], [0, 68, 100, 7], [0, 84, 34, 16]],
  // A written page under its headline
  [[0, 30, 100, 6], [0, 42.8, 93, 6], [0, 55.6, 98, 6], [0, 68.4, 84, 6], [0, 81.2, 90, 6], [0, 94, 46, 6], [0, 0, 66, 18]],
  // The nearest result stands tallest
  [[0, 72, 6, 28], [15, 54, 7, 46], [30, 32, 8, 68], [64, 32, 8, 68], [80, 54, 7, 46], [94, 72, 6, 28], [44, 0, 14, 100]],
  // A question, and an answer that names one company
  [[42, 0, 58, 17], [0, 32, 84, 8], [0, 47, 70, 8], [46, 62, 42, 8], [0, 77, 90, 8], [0, 92, 52, 8], [0, 62, 40, 8]],
  // Other sites pointing at one
  [[0, 0, 22, 22], [0, 39, 22, 22], [0, 78, 22, 22], [31, 10, 14, 14], [31, 43, 14, 14], [31, 76, 14, 14], [56, 14, 44, 72]],
  // Many visitors, one enquiry
  [[0, 0, 100, 9], [8, 15, 84, 9], [17, 30, 66, 9], [26, 45, 48, 9], [34, 60, 32, 9], [40, 75, 20, 9], [44, 90, 12, 10]],
  // Growth
  [[0, 88, 5, 12], [10, 79, 7, 21], [22, 67, 9, 33], [36, 52, 11, 48], [52, 36, 12, 64], [68, 18, 14, 82], [86, 0, 14, 100]],
];
export const GLYPH_N = 7;
export function glyph(kind: string, i: number): number {
  const t = i / (GLYPH_N - 1), n = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
  const v = kind === "rise" ? 0.08 + 0.92 * t ** 1.7 : kind === "wave" ? 0.14 + 0.86 * Math.abs(Math.sin(t * 9.4) * Math.sin(t * Math.PI)) : 0.08 + n * 0.8;
  return Math.round(Math.min(1, v) * 1000) / 1000;
}
