export const PARTICLE_CAP = 120;
export const FLOAT_CAP = 3;
export const FLOAT_MS = 900;
export const HIT_STOP_MS = 60;

export function feelFlags(reduce: boolean): { shake: boolean; hitStop: boolean; floats: boolean; particles: number } {
  if (reduce) return { shake: false, hitStop: false, floats: false, particles: PARTICLE_CAP / 2 };
  return { shake: true, hitStop: true, floats: true, particles: PARTICLE_CAP };
}

/** One animation loop. Stops when the page hides or the caller disposes it. */
export function startFrameLoop(tick: (dt: number, now: number) => void): () => void {
  let raf = 0;
  let last = 0;
  let stopped = false;
  const frame = (now: number) => {
    if (stopped || document.hidden) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    tick(dt, now);
    raf = requestAnimationFrame(frame);
  };
  const onVis = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      last = 0;
      return;
    }
    if (!stopped) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener("visibilitychange", onVis);
  raf = requestAnimationFrame(frame);
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    document.removeEventListener("visibilitychange", onVis);
  };
}
