import { onTick } from "./clock";
import { params } from "./params";
import { state } from "./state";

export function attachOceanPath() {
  const path = params.ocean.path;
  let offsets: number[] = [], range = 1;
  const measure = () => {
    range = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    offsets = path.map(p => Math.max(0, Math.min(range, (document.getElementById(p.id)?.getBoundingClientRect().top ?? 0) + scrollY - innerHeight * 0.15)));
  };
  const observer = new ResizeObserver(measure);
  observer.observe(document.body); window.addEventListener("resize", measure); measure();
  const off = onTick(() => {
    const y = state.scroll.smooth * range;
    let i = 0;
    while (i < path.length - 2 && y > offsets[i + 1]) i++;
    const a = path[i], b = path[i + 1];
    // Transition in the final viewport before each chapter, hold the composition during reading.
    const end = offsets[i + 1], start = Math.max(offsets[i], end - innerHeight * 0.85);
    const t = Math.max(0, Math.min(1, (y - start) / Math.max(1, end - start)));
    const e = t * t * (3 - 2 * t);
    const mix = (a: number, b: number) => a + (b - a) * e;
    Object.assign(state.ocean, { x: mix(a.x, b.x), y: mix(a.y, b.y), height: mix(a.height, b.height), depth: mix(a.z, b.z) });
  }, 15);
  return () => { off(); observer.disconnect(); window.removeEventListener("resize", measure); };
}
