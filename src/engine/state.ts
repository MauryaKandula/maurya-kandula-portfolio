/** Cross-system runtime state (pointer, scroll, intro progress). Plain mutable object: no React re-renders. */
export const state = {
  pointer: { x: 0.5, y: 0.5, vx: 0, vy: 0, speed: 0, px: 0, py: 0, down: false, seen: false, type: "mouse" as string },
  clicks: [] as { x: number; y: number; px: number; py: number; t: number }[],
  scroll: { raw: 0, smooth: 0, velocity: 0, section: 0 },
  form: 0, // liquid -> monogram formation progress (0..1)
  intro: 0, // entrance camera dolly progress (0..1)
  reduced: false,
  tier: "high" as string,
  fps: 0,
  frameMs: 0,
};

export function pointerToUv(clientX: number, clientY: number) {
  return { x: clientX / window.innerWidth, y: 1 - clientY / window.innerHeight };
}
