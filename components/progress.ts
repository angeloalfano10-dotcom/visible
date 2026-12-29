/** Smoothed scroll progress (0 to 1) of a tall section with a pinned screen. Runs only while it is on screen. */
export function track(el: HTMLElement, on: (p: number) => void, measure = () => -el.getBoundingClientRect().top / (el.offsetHeight - innerHeight)) {
  let raf = 0, p = -1, last = 0;
  const tick = (t: number) => {
    raf = requestAnimationFrame(tick);
    const goal = Math.max(0, Math.min(1, measure()));
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    // Finger scrolling arrives in steps; a short follow keeps the camera smooth.
    const next = p < 0 ? goal : p + (goal - p) * (1 - Math.exp(-dt * 9));
    if (Math.abs(next - p) < 0.00004) return;
    on((p = next));
  };
  const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(tick); } });
  io.observe(el);
  return () => { io.disconnect(); cancelAnimationFrame(raf); };
}
