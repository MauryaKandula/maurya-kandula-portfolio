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
    inkDissipation: 0.42,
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
  geometry: { deformation: 0.40, inspectTurn: 1.42 },
  ocean: { waveSpeed: 1.05, waveStrength: 1, waveHold: 0.22, waveAttack: 14.5, waveRelease: 4.0, dragFlow: 0.40, turns: 0, autoSpinRate: 0.055, breatheAmp: 0.042, dragGain: 0.009, tiltLimit: 0.55, inertia: 5.4, returnRate: 0.55, caustics: 0.34,
    path: [
      { id: 'surface', x: 0.74, y: 0.50, height: 0.44, z: 0 },
      { id: 'descent', x: 0.72, y: 0.48, height: 0.37, z: -0.5 },
      { id: 'xero-os', x: 0.92, y: 0.44, height: 0.13, z: -2.0 },
      { id: 'work', x: 0.93, y: 0.36, height: 0.11, z: -2.2 },
      { id: 'current', x: 0.19, y: 0.45, height: 0.28, z: -0.9 },
      { id: 'skills', x: 0.92, y: 0.48, height: 0.11, z: -2.8 },
      { id: 'lab-preview', x: 0.92, y: 0.40, height: 0.11, z: -3.0 },
      { id: 'frontier', x: 0.92, y: 0.39, height: 0.12, z: -1.4 },
      { id: 'about', x: 0.92, y: 0.45, height: 0.11, z: -2.0 },
      { id: 'contact', x: 0.79, y: 0.48, height: 0.30, z: -0.35 }
    ] },
  camera: { movement: 0.85 },
  animation: { duration: 1, descent: 3.95, trailMs: 92, rippleMs: 320 },
  sound: { music: true, effects: true, musicLevel: 25, effectsLevel: 32 },
  audioFadeSeconds: 2.5,
  render: { resolutionScale: 1 },
};

export type Params = typeof defaults;
export const params: Params = JSON.parse(JSON.stringify(defaults));
