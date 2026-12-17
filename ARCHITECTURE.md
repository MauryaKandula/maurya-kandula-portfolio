# Architecture — MAURYA / ZERO (V6 Production)

```
gsap.ticker (src/engine/clock.ts — sole rAF loop)
  ├── UI springs & interactions (Cursor, MagneticLink, SplitText, scroll smoothing)
  ├── Visible interactive previews, MoreToCome canvas & Engineering Lab (IntersectionObserver-gated onTick)
  └── R3F advance() ──► Scene.useFrame
         ├── Inputs → splats → FluidSim.step (half-float ping-pong FBOs)
         ├── Composite shader (liquid-metal film + backdrop)
         └── MK monogram mesh (360° Y-axis scroll rotation + GPU deformation + chrome shader)
```

## Core Architecture
- **Unified Clock & Motion (`src/engine/clock.ts`, `motionConfig.ts`, `params.ts`, `spring.ts`)**: Single `gsap.ticker` loop suspended automatically in background tabs (`document.hidden`). Zero external `requestAnimationFrame` loops.
- **WebGL Simulation (`src/engine/FluidSim.ts`, `shaders/fluid.ts`, `shaders/display.ts`, `monogramGeometry.ts`)**: Half-float ping-pong FBO Navier-Stokes solver + centered 3D `MK` sculpture (`Z = 0.78`) with progressive `0 → 2π` Y-axis scroll rotation and adaptive tier scaling (`quality.ts`).
- **Persistent App Shell (`src/ui/SiteShell.tsx`, `ModeContext.tsx`, `AskMaurya.tsx`)**: Keeps a single WebGL context alive across `/`, `/projects`, `/work/[slug]`, `/lab`, `/hire`, and `/resume`, passing `subdued={pathname !== "/"}` on inner routes, adapting desktop pill navigation into a zero-overflow mobile drawer (`<= 960px`), and mounting the local deterministic **Ask Maurya** guide globally.
- **Expandable Verified Data Layer (`src/data/projects.ts`, `skills.ts`, `caseStudiesPart1.ts`, `caseStudiesPart2.ts`, `src/content.ts`)**: 14 public entries, 11 15-section technical case studies, 15-category interactive skill network distinguishing *Demonstrated* vs. *Currently Learning*, and cached GitHub public API feed with verified fallback.
- **Deployment Architecture (`next.config.ts`, `src/lib/siteConfig.ts`, `.github/workflows/deploy.yml`)**: All 21 routes pre-render statically (zero server-side secrets or runtime DBs). Supports both local/Vercel Node server mode (with security headers) and GitHub Pages static export (`STATIC_EXPORT=true`, `NEXT_PUBLIC_BASE_PATH`, `withBase()` asset helper).

## V8 audio and asset provenance

The original procedural composition and eight cue voicings in src/engine/sound.ts were written for this portfolio with Codex. Six overlapping synth chords use detuned sine pairs, stereo placement, slow envelopes and a single delay tap. No external music, samples, recordings, audio files or microphone. No separate licence is assigned. The existing ticker schedules ahead against Web Audio time. An explicit click enables playback. The mode boundary disposes the audio graph, the visibility handler fades and suspends it, and mz-mix stores only channel settings.

public/third-party-notices.txt retains the font and noise licences from google/fonts (ofl/spacegrotesk, ofl/jetbrainsmono) and ashima/webgl-noise, the Poimandres licence and installed runtime notices. Recheck these on upgrades. Project media URLs remain in the verified case study data.

## V9 descent and audio

HomeView owns one scoped GSAP timeline for the sculpture and text. The composite adds refracted shafts and sparse motes in the existing pass. The rotation control feeds a separate damped spring. The chapter rail reads actual document offsets. Frontier uses self-contained synthetic data and the public project list.

Soundings replaces the six-chord V8 arrangement with eight overlapping voicings above D2, a custom harmonic wavetable, detuned pairs, a depth-dependent low-pass filter and a short stereo impulse generated on activation. No recorded material. The optional mz-auto preference only resumes on a positive browser policy check. Terminal commands use a fixed local vocabulary with no interpreter or subprocess.

Static export hardening uses scripts/secure-export.mjs after path normalization. Each HTML page receives a CSP with hashes of its own inline Next bootstrap scripts. GSAP inline styles remain allowed. scripts/check-export.mjs verifies hash coverage and absence of remote image embeds. Server-only headers are not claimed as Pages protections.

V10 reuses the existing scene, raycaster and single clock. oceanPath reads section offsets on resize and interpolates normalized placement from params.ocean.path. SculptureControl follows the projected bounds while actual mesh hit tests initiate pointer capture. Release, cancellation, blur and unmount restore input state. Sound filtering follows chapter depth. No added dependencies or render passes. The prior slider is replaced with direct manipulation and keyboard arrow/Home/Escape controls.

## V12 ABYSS INFINITY GPU Absorption & Story Architecture
- **Coordinated GPU MK Absorption (`FluidSim.ts`, `shaders/fluid.ts`, `shaders/display.ts`, `Scene.tsx`)**: Replaces V11.1's `currentPos` metallic-tube morph with a half-float `ink` `DoubleFBO` and an offscreen `mkMask` `WebGLRenderTarget` (`simRes`, `depthBuffer: true`, disposed/resized alongside `FluidSim`). Both `mkMaskFrag` and `monoFrag` evaluate the shared `erosionGLSL` field so the eroding shoreline, `absorbVelFrag` momentum shear/convergence, `absorbInkFrag` midnight-blue deposit/consumption, and `compositeFrag` ocean refraction stay pixel-aligned without CPU readback. At `uLiquid >= 0.965`, `mesh.current.visible` turns false so zero solid silhouette or depth artifact remains.
- **Interactive XERO OS Stage (`src/ui/XeroOsStage.tsx`)**: Traces 4 selectable sample user requests across the 7 planned local OS layers (`User Request` -> `Intent Understanding` -> `Context Retrieval` -> `Permission Decision` -> `System Service` -> `Operating System` -> `Verified Response`) on the shared `onTick` clock, clearly labeled as *In Active Development / Planned Architecture*.
- **Soundings V12 Cues (`src/engine/sound.ts`)**: Adds throttled `"dissolve"`, `"reconstruct"`, and `"slide"` cues plus a subtle 3-note crystalline motif (`D4 -> A4 -> E5`) for laptop/mobile speaker clarity while preserving single-`AudioContext` lifecycle, policy-aware autoplay, persistent mute, and silent Engineer Mode.
- **V12.5 ABYSS DESCENT Refinements**: `monogramGeometry.ts` builds a 6-shard interlocking smoked obsidian-titanium `MK` (`aPart`, `aOrigin`, `aSpin`, zero floating tubes) driven by `state.intro`/`state.form`/`state.sweep` in `Descent.tsx` and `display.ts`. `compositeFrag`, `Chapters.tsx`, and `sound.ts` synchronize across 5 bathymetric zones (`SURFACE` -> `TWILIGHT` -> `MIDNIGHT` -> `ABYSS` -> `HADAL CORE`).
- **V12.6 Spatial Intelligence (`src/engine/spatialAnchors.ts`, `oceanPath.ts`, `Scene.tsx`)**: Cached layout-derived anchor measurement (`measureAnchors`) with ±9% viewport hysteresis (`selectAnchor`), invisible fluid-state anchor handoff (`snap` when `absorption >= 0.78`), 9 critically damped spatial springs in `Scene.tsx`, `uFogFactor`/`uAnchorLight`/`uRimBoost` shader depth integration in `monoFrag`, and `state.ocean.interactive` hit-gating in `SculptureControl.tsx` and `Cursor.tsx`.
- **V13 ABYSS SIGNATURE (`monogramGeometry.ts`, `display.ts`, `HomeView.tsx`)**: Restored the exact `b6ee05c`/`f1ee7ae` watertight beveled `M` & `K` geometry and chrome reflection formula while keeping V12.5/V12.6 fluid absorption, spatial anchor springs, 5-zone depth shaders, Hadal Core, and 7-chapter structure intact.
