import GUI from "lil-gui";
import { defaults, params } from "@/engine/params";
import { state } from "@/engine/state";

/** Development-only live tuning panel (open with ?dev). Never imported in production builds. */
export function mountDevPanel(): () => void {
  const gui = new GUI({ title: "MAURYA / ZERO — dev controls", width: 300 });
  const f = gui.addFolder("Fluid");
  f.add(params.fluid, "viscosity", 0, 0.6, 0.005).name("viscosity / diffusion");
  f.add(params.fluid, "turbulence", 0, 2, 0.01);
  f.add(params.fluid, "vorticity", 0, 60, 0.5);
  f.add(params.fluid, "dyeDissipation", 0, 4, 0.01).name("dye dissipation");
  f.add(params.fluid, "velocityDissipation", 0, 3, 0.01).name("velocity dissipation");
  f.add(params.fluid, "pointerInfluence", 0, 3, 0.01).name("pointer influence");
  f.add(params.fluid, "rippleIntensity", 0, 3, 0.01).name("ripple intensity");
  f.add(params.fluid, "ambient", 0, 2, 0.01).name("ambient flow");
  f.add(params.fluid, "splatRadius", 0.04, 0.4, 0.005).name("splat radius");
  f.add(params.fluid, "pressureIterations", 4, 40, 1).name("pressure iterations");
  const l = gui.addFolder("Look");
  l.add(params.look, "backdrop", 0.5, 1.2, 0.01);
  l.add(params.look, "wave", 0, 1.5, 0.01);
  l.add(params.look, "scatter", 0, 1.5, 0.01);
  l.add(params.look, "sediment", 0, 1, 0.01);
  l.add(params.look, "lighting", 0, 2.5, 0.01);
  l.add(params.look, "reflection", 0, 2, 0.01).name("reflection intensity");
  l.add(params.look, "refraction", 0, 3, 0.01);
  l.add(params.look, "bloom", 0, 2, 0.01);
  const g = gui.addFolder("Geometry / camera / time");
  g.add(params.ocean, "turns", 1, 1.5, 0.01);
  g.add(params.ocean, "caustics", 0, 0.8, 0.01);
  g.add(params.animation, "descent", 2, 6, 0.05);
  g.add(params.geometry, "deformation", 0, 3, 0.01).name("geometry deformation");
  g.add(params.camera, "movement", 0, 2, 0.01).name("camera movement");
  g.add(params.animation, "trailMs", 40, 160, 1);
  g.add(params.animation, "rippleMs", 180, 480, 1);
  g.add(params.animation, "duration", 0.3, 3, 0.05).name("animation duration (next load)");
  g.add(params.render, "resolutionScale", 0.4, 1.5, 0.05).name("render resolution scale");
  const audio = gui.addFolder("Default mix");
  audio.add(params.sound, "musicLevel", 0, 100, 1);
  audio.add(params.sound, "effectsLevel", 0, 100, 1);
  const stats = { fps: 0, tier: "" };
  const s = gui.addFolder("Measured");
  const fpsC = s.add(stats, "fps").listen().disable();
  s.add(stats, "tier").listen().disable();
  const timer = setInterval(() => { stats.fps = Math.round(state.fps); stats.tier = state.tier; fpsC.updateDisplay(); }, 500);
  gui.add({ reset: () => { Object.assign(params.fluid, defaults.fluid); Object.assign(params.look, defaults.look); Object.assign(params.geometry, defaults.geometry); Object.assign(params.camera, defaults.camera); Object.assign(params.animation, defaults.animation); Object.assign(params.render, defaults.render); Object.assign(params.sound, defaults.sound); gui.controllersRecursive().forEach((c) => c.updateDisplay()); } }, "reset").name("Reset to defaults");
  return () => { clearInterval(timer); gui.destroy(); };
}
