# MAURYA / ZERO — Design System (V12 ABYSS INFINITY)

Design reference: Stitch project `12660486894044069897` (`NEON // BLUE`, Direction D / D2 NEURAL FLUID, plus D2 case study hierarchy), evolved into **ABYSS INFINITY** — an underwater engineering universe pairing midnight-blue volumetric ocean depth with liquid-titanium precision.

## Palette & Typography
- Surfaces: Abyss Black `#01040C` / `#020616`, Midnight Ocean `#020B1D`, Deep Water `#031A38`, Hairline `#2A3043`
- Accents: Electric Blue `#007CFF` / `#008CFF`, Bioluminescence `#00E5FF`, Ice Highlights `#C7F4FF` / `#BAF3FF`, Liquid Titanium `#8AACD5`, Primary Text `#F2F8FF`
- Typefaces: `Space Grotesk` (monumental display & editorial UI) + `JetBrains Mono` (layer badges, telemetry, metadata)
- Monumental Hero Hierarchy: `MAURYA KANDULA` is the unmistakable primary `<h1>` (`clamp(3.0rem, 8.1vw, 8.2rem)` desktop, `clamp(2.45rem, 12.2vw, 4.4rem)` mobile, `white-space: nowrap` per `.tl` line), paired with `ENGINEERING THE UNEXPECTED.` beneath and two restrained primary actions (`Explore Work`, `Resume`) plus quiet inline `Hiring Centre ↗` and `GitHub ↗` links.

## 3D Identity & True Fluid Absorption (`src/engine/motionConfig.ts`)
- **360° 3D MK Scroll Rotation**: The centered liquid-titanium `MK` sculpture (`beveled ExtrudeGeometry`, smooth welded normals) rotates progressively through a complete `2π` (`360°`, `turns: 1.0`) revolution around its vertical Y-axis across the page and returns cleanly front-facing at `#contact` (Final Signal), while preserving independent pointer-reactive tilting and hold-and-rotate inspection.
- **True GPU MK Fluid Absorption & Reconstruction**: Scrolling triggers coherent edge-first erosion (`erosionField`) synced between an offscreen `mkMask` silhouette target and `monoFrag`, injecting tangential shear momentum and a transported midnight-blue concentration field (`FluidSim.ink`) into the live Navier-Stokes solver before hiding the mesh (`absorption >= 0.965`). Stopping scroll converges local fluid currents and reconstructs the exact original titanium `MK`.
- **8-Chapter Journey & Mobile Art Direction**: Surface (`#surface`), Descent (`#descent`), XERO OS interactive flagship (`#xero-os` at `~1003px` on mobile, `<1650px` on desktop), Discovery horizontal exhibition (`#work` + `MoreToCome`), Engineering Depth (`#current` + `#skills`), Engineering Lab & Frontier (`#lab-preview` + `#frontier`), Identity (`#about` + `#github`), and Final Signal (`#contact`). Dedicated mobile snap rails keep `390×844` height at `11,441px` (51.6% reduction from `23,625px`) with zero horizontal overflow (`320px`–`2560px`) and non-overlapping `Ask Maurya` controls.
