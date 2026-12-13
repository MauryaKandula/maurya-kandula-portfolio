/**
 * Shared mutable tuning parameters. Read every frame by the engine; mutated by the
 * dev-only control panel. Production never imports the panel, so these stay at defaults.
 */
export const defaults = {
  fluid: {
    viscosity: 0.11,
    turbulence: 0.35,
    vorticity: 15,
    dyeDissipation: 0.52,
    velocityDissipation: 0.38,
    pointerInfluence: 0.85,
    rippleIntensity: 0.85,
    ambient: 0.55,
    splatRadius: 0.15,
    pressureIterations: 18,
  },
  look: {
    lighting: 1.0,
    reflection: 1.0,
    refraction: 0.72,
    bloom: 0.38,
  },
  geometry: { deformation: 0.78 },
  camera: { movement: 0.85 },
  animation: { duration: 1 },
  render: { resolutionScale: 1 },
};

export type Params = typeof defaults;
export const params: Params = JSON.parse(JSON.stringify(defaults));
