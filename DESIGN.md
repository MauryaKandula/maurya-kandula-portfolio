# MAURYA / ZERO — Design System (V6 Final Production)

Design reference: Stitch project `12660486894044069897` (`NEON // BLUE`, Direction D / D2 NEURAL FLUID, plus D2 case study hierarchy). Stitch guides spacing, typographic scale, recruiter clarity, and mobile ergonomics while custom WebGL shaders exceed static prototypes.

## Palette & Typography
- Surfaces: Obsidian `#020617`, Midnight `#0A1124`, Panel `#151B2D`, Hairline `#2A3043`
- Accents: Electric Blue `#008CFF`, Ice Cyan `#00E5FF` / `#BAF3FF`, Text `#EEF0FF`, Muted `#A5AAC2`
- Typefaces: `Space Grotesk` (display & editorial UI) + `JetBrains Mono` (status pills, benchmarks, metadata)
- Headline discipline: `.tl` and `.split-word` enforce `white-space: nowrap` with responsive clamps (`clamp(2.15rem, 5.9vw, 6.8rem)` desktop/ultrawide, `clamp(1.85rem, 8.9vw, 3.6rem)` mobile) so `ENGINEERING`, `THE`, and `UNEXPECTED.` never break mid-word or collide with the 3D `MK` sculpture across `390px`–`2560px+` viewports.

## 3D Identity & Central Motion Pacing (`src/engine/motionConfig.ts`)
- **Restored 360° 3D MK Scroll Rotation**: The centered liquid-metal `MK` sculpture (`Z = 0.78` capsule depth) rotates progressively through a complete `2π` (`360°`) revolution around its central vertical Y-axis as the visitor scrolls downward and reverses naturally on upward scroll, revealing side profiles, rear geometry, and reflections, while maintaining independent pointer-reactive tilting (`rotK: 36, rotC: 12`).
- **Cinematic Timings**: `2.1s` skippable session-once entrance, `1.15s` hero typography (`95ms` stagger), `1.0s` project reveals, `0.85s` route transitions, `260ms` magnetic buttons, `115ms` cursor smoothing, `34s` ambient rotation cycle, `11.5s` organic surface deformation.
- **Signature "More to Come" Stage**: Partially formed liquid-metal spline core with 72 assembling procedural particles, pointer-reactive deformation, and a subtle development pulse indicator (no fake countdowns or percentages).

## Dual Mode Parity & Interactive Guides
- **Cinematic Mode** & **Engineer Mode** deliver identical factual content across `/`, `/projects`, `/work/[slug]`, `/lab`, `/hire`, and `/resume`, plus the floating **Ask Maurya** automated portfolio guide (`Automated Portfolio Guide · Verified Local Knowledge`).
