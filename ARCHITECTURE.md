# Architecture

```
gsap.ticker (clock.ts)  ──►  UI subscribers (springs, cursor, text distortion, magnetic buttons, scroll smoothing)
                        └─►  R3F advance()  ──►  Scene.useFrame
                                   │  inputs → splats → FluidSim.step → uniforms → render
                                   ├─ background: composite shader (fluid film over backdrop)
                                   └─ MK monogram mesh (vertex deformation + chrome shader)
```
- **FluidSim** (`engine/FluidSim.ts`, shaders in `engine/shaders/fluid.ts`): half-float ping-pong FBOs; ambient stream-function flow, vorticity confinement, viscosity, divergence, Jacobi pressure (clear-decayed), projection, semi-Lagrangian advection of velocity and dye. Adaptive resolution via `resize()` (disposes old targets).
- **Monogram** (`monogramGeometry.ts`, `monoVert/monoFrag`): merged capsule strokes; vertex shader does formation morph, simplex-noise swells, pointer swell, click ripple front, scroll twist; normals rebuilt by finite differences of the deformed surface.
- **Quality** (`quality.ts`): tiers high/medium/low/minimal; measured frame-time windows downgrade (and cautiously upgrade once) ; DPR clamped per tier × `resolutionScale`.
- **UI** (`src/ui`): DOM text/nav above the canvas; Engineer Mode unmounts the canvas entirely.
- **Dev panel** (`ui/DevPanel.ts`): lil-gui, dynamically imported only when `NODE_ENV==="development"` and `?dev`; absent from production bundles.
- **Library decisions**: `@react-three/drei` and `@react-three/postprocessing` verified compatible (peer ranges OK for React 19 / three 0.187) but intentionally NOT installed — bloom is computed from the fluid thickness field inside the composite shader, avoiding a second render pipeline. `motion` not installed: springs are a 20-line class on the shared clock, avoiding overlapping animation systems.
- **Linting**: `Scene.tsx` disables `react-hooks/immutability` (imperative render loop); `Portfolio.tsx` disables `set-state-in-effect` (post-hydration capability detection).