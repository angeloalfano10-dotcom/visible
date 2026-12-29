import type Lenis from "lenis";
/** The one smooth scroller, shared so a section can guide it. Null on reduced motion. */
export const scroll: { lenis: Lenis | null } = { lenis: null };
