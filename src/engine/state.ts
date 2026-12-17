/** Cross-system runtime state (pointer, scroll, intro progress). Plain mutable object: no React re-renders. */
export const state = {
  pointer: { x: 0.5, y: 0.5, vx: 0, vy: 0, speed: 0, px: 0, py: 0, down: false, seen: false, type: "mouse" as string },
  clicks: [] as { x: number; y: number; px: number; py: number; t: number }[],
  scroll: { raw: 0, smooth: 0, velocity: 0, section: 0 },
  inspect: 0,
  ocean: {
    chapter: 0,
    anchorId: "surface",
    mode: "foreground" as "foreground" | "side" | "distant" | "background" | "absorbed",
    interactive: true,
    x: 0.74,
    y: 0.5,
    height: 0.44,
    depth: 0,
    yawBias: -0.14,
    pitchBias: 0,
    fogFactor: 0,
    lightScale: 1,
    rimBoost: 1,
    availW: 0,
    absorption: 0,
    snap: false,
  },
  sculpture: { active: false, yaw: 0, pitch: 0, vx: 0, vy: 0, resetTick: 0, left: 0, top: 0, width: 0, height: 0, hit: null as null | ((x: number, y: number) => boolean) },
  night: false,
  form: 1, // liquid -> monogram formation progress (0..1)
  intro: 1, // entrance camera dolly progress (0..1)
  sweep: 1, // post-assembly studio light sweep across MK (0..1)
  reduced: false,
  tier: "high" as string,
  fps: 0,
  frameMs: 0,
};

export function pointerToUv(clientX: number, clientY: number) {
  return { x: clientX / window.innerWidth, y: 1 - clientY / window.innerHeight };
}

// Discrete actions only. Continuous animation remains on the shared ticker.
export type ExperienceAction = "replay" | "skip" | "enable" | "silence" | "chapter" | "assembly" | "discovery" | "command" | "dissolve" | "reconstruct" | "slide";
export function signal(action: ExperienceAction) {
  window.dispatchEvent(new CustomEvent("mz-experience", { detail: action }));
}
export function listen(callback: (action: ExperienceAction) => void) {
  const handle = (e: Event) => callback((e as CustomEvent<ExperienceAction>).detail);
  window.addEventListener("mz-experience", handle);
  return () => window.removeEventListener("mz-experience", handle);
}
