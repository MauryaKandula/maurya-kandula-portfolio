/**
 * Shared mutable tuning parameters. Read every frame by the engine; mutated by the
 * dev-only control panel. Production never imports the panel, so these stay at defaults.
 */
export const defaults = {
  fluid: {
    viscosity: 0.06,
    turbulence: 0.55,
    vorticity: 24,
    dyeDissipation: 0.85,
    velocityDissipation: 0.28,
    pointerInfluence: 1,
    rippleIntensity: 1,
    ambient: 0.8,
    splatRadius: 0.16,
    pressureIterations: 18,
  },
  look: {
    lighting: 1,
    reflection: 1,
    refraction: 1,
    bloom: 0.6,
  },
  geometry: { deformation: 1 },
  camera: { movement: 1 },
  animation: { duration: 1 },
  render: { resolutionScale: 1 },
};

export type Params = typeof defaults;
export const params: Params = JSON.parse(JSON.stringify(defaults));
