/**
 * Shared mutable tuning parameters. Read every frame by the engine; mutated by the
 * dev-only control panel. Production never imports the panel, so these stay at defaults.
 */
export const defaults = {
  fluid: {
    viscosity: 0.11,
    turbulence: 0.35,
    vorticity: 15,
    dyeDissipation: 0.44,
    velocityDissipation: 0.38,
    pointerInfluence: 0.85,
    rippleIntensity: 0.85,
    ambient: 0.55,
    splatRadius: 0.15,
    pressureIterations: 18,
  },
  look: {
    backdrop: 0.92,
    wave: 1,
    scatter: 0.78,
    sediment: 0.6,
    lighting: 1.04,
    reflection: 1.0,
    refraction: 0.72,
    bloom: 0.38,
  },
  geometry: { deformation: 0.48, inspectTurn: 1.42 },
  camera: { movement: 0.85 },
  animation: { duration: 1, descent: 3.95, trailMs: 92, rippleMs: 320 },
  sound: { music: true, effects: true, musicLevel: 38, effectsLevel: 32 },
  render: { resolutionScale: 1 },
};

export type Params = typeof defaults;
export const params: Params = JSON.parse(JSON.stringify(defaults));
