import gsap from "gsap";

/**
 * Unified animation clock. gsap.ticker is the ONLY requestAnimationFrame loop in the app.
 * React Three Fiber runs with frameloop="never" and is advanced from here, so the fluid
 * simulation, the 3D scene, springs, cursor, text distortion and GSAP tweens share one timebase.
 */
type TickFn = (dt: number, t: number) => void;
interface Sub { fn: TickFn; order: number }

export const clock = { t: 0, dt: 1 / 60, frame: 0 };

const subs: Sub[] = [];
let started = false;

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  gsap.ticker.lagSmoothing(500, 33);
  gsap.ticker.add((time, deltaMs) => {
    if (document.hidden) return; // background tabs: no work at all
    clock.t = time;
    clock.dt = Math.min(Math.max(deltaMs / 1000, 0.001), 0.05); // clamp huge gaps (tab refocus)
    clock.frame++;
    for (const s of subs) s.fn(clock.dt, clock.t);
  });
}

/** Subscribe to the unified clock. Lower `order` runs first (UI/springs < sim < render). */
export function onTick(fn: TickFn, order = 0): () => void {
  start();
  const sub = { fn, order };
  subs.push(sub);
  subs.sort((a, b) => a.order - b.order);
  return () => {
    const i = subs.indexOf(sub);
    if (i >= 0) subs.splice(i, 1);
  };
}
