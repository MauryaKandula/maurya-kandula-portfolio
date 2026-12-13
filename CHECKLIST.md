# Implementation checkpoint — hero prototype (2026-12-13)

## Done
- [x] Stitch project retrieved (DESIGN.md, 23 screens, storyboards); 6 reference sites studied
- [x] Next/React/TS/R3F/GSAP stack, compatibility verified
- [x] GPU fluid: advection, pressure, divergence, vorticity, viscosity, dissipation, ambient flow, pointer/click/touch/scroll injection
- [x] MK liquid-metal monogram, formation intro, pointer/click/scroll deformation, spring rotation
- [x] Liquid-glass nav, magnetic buttons, context cursor, direction-sensitive headline distortion, scroll camera
- [x] Adaptive quality, DPR caps, tab-pause, WebGL fallback, reduced motion, Engineer Mode
- [x] Dev panel (`/?dev`, dev server only)
- [x] lint, tsc, build, Playwright (6 tests), screenshots in `screenshots/`

## Outstanding
- [ ] Resume PDF (`public/resume.pdf`) — none found for Maurya; link currently 404s
- [ ] Contact email / channels; verify education text against resume
- [ ] Mobile nav is horizontally scrollable (Engineer Mode label clipped on 390px)
- [ ] Real-device mobile & integrated-GPU laptop measurements
- [ ] Video recording of interactions (screenshots only so far)
- [ ] Other routes (out of scope)

## Measured (RTX 3060, headless Chromium/ANGLE D3D11, vsync-capped 60Hz, DPR 1)
- Desktop 1440×900: tier high, sim 307×192, dye 1229×768, ~59 fps (16.9 ms)
- Mobile emulation 390×844 @2x: tier medium, sim 128×277, dye 512×1108, ~59 fps
- Draw calls/frame (final pass): 1 scene call + monogram; 8 textures, 3 geometries; no growth observed
- Headroom beyond vsync not measured (cap).