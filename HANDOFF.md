# MAURYA / ZERO — V6 Production Release Handoff

**Date**: 2026-12-13  
**GitHub Repository**: `https://github.com/MauryaKandula/maurya-kandula-portfolio`  
**Production Target URL**: `https://mauryakandula.github.io/maurya-kandula-portfolio/`  
**Local Server**: `http://localhost:3100`

## V6 Completed Upgrades
1. **Restored 360° 3D MK Scroll Rotation**: Centered liquid-metal `MK` sculpture (`Z = 0.78`) rotates progressively through `0 → 2π` around its central vertical Y-axis on downward scroll and reverses smoothly on upward scroll, with independent pointer tilt (`rotK: 36, rotC: 12`). Verified in Playwright: `rotTop=0.02 rad → rotMid=2.70 rad → rotBot=6.14 rad → rotRev=0.78 rad`.
2. **Typography & Alignment Fixed**: `white-space: nowrap` per headline line/word and responsive clamps verified with zero mid-word wrapping across `390×844` mobile, `1440×900` desktop, and `2560×1080` ultrawide.
3. **Expanded Archive & Signature More-to-Come**: Multi-filtering by 12 domains, technology, and completion status, plus interactive liquid-metal + assembling particle `MoreToCome` stage (`THE NEXT BUILD IS ALREADY TAKING SHAPE.` / `MORE PROJECTS IN DEVELOPMENT.`) on `/` and `/projects`.
4. **15-Category Interactive Technical Skills Network**: Connects verified technologies to shipped repositories and explicitly separates *Currently Learning* areas (zero invented skill percentages).
5. **Recruitment & Hiring Centre (`/hire`) & Ask Maurya Guide**: Two-click recruiter evaluation hub, selectable 1-page ATS PDF (`/resume.pdf` + `/resume`), and zero-API-key automated local portfolio guide (`AskMaurya.tsx`).
6. **Production Polish & CI/CD**: `MK` SVG favicon, `1200×630` Open Graph image (`public/og-image.png`), SEO metadata, `sitemap.xml`, `robots.txt`, custom `not-found.tsx` & `error.tsx`, and `.github/workflows/deploy.yml` for GitHub Pages static export.

## Verified Results
- **rAF / BOM audit**: `0` stray `requestAnimationFrame` calls outside `src/engine/clock.ts`; `0` UTF-8 BOM files.
- **Lint & Typecheck**: `npm run lint` (`0` errors, `0` warnings), `npm run typecheck` (`0` errors).
- **Builds**: Standard `next build` (`21/21` static/SSG routes) AND GitHub Pages static export (`STATIC_EXPORT=true`, `out/` verified) both succeeded.
- **Playwright E2E (`npm run test:e2e`)**: `12/12` passed (`36.7s`), `0` console/page errors; desktop WebGL measured `60.04 fps` (`16.66 ms`), tier `high`, `simRes [307, 192]`, `dyeRes [1229, 768]`.

## V8 local review · 2026-12-14
Branch `codex/v8-cinematic-signature` from clean `b6ee05c`. Reframed MK and mobile copy, added a refracted waterline and studio strip, paired exhibitions, masked reveals and a fine-pointer pulse. Baseline on this machine at 1440×900 measured 59.96 fps at DPR 1.5. No publication before approval.

V8 second pass added opt-in procedural audio, keyboard commands, traceable architecture, related work, contact download and dated releases. The Windows-only static export fix mirrors nested App Router payloads at the dotted paths clients request. Run node scripts/check-export.mjs after the Pages build, or pass the custom root URL as its argument.

Both static configurations built with 22 generated entries. The Pages path and a reserved test origin (https://portfolio.example) passed scripts/check-export.mjs for 17 sitemap pages, browser navigation to XERO and seven mobile routes at 320px. All 11 remote case-study assets returned HTTP success. Pattern checks found no obvious credentials, excluded project names or local paths. The PDF had no authoring metadata fields. Review SECURITY.md before publication.

Review at http://localhost:3100 with Ctrl/⌘ K, the waveform beside MK and the Work section. Use npm run start -- -p 3100 after a normal build. Branch is local and uncommitted pending approval.

Final local checks passed lint, strict types, normal production build and 16/16 Chromium tests. Desktop at 1440×900 retained ~60 fps at DPR 1.5 (one rotation pass 58.71 fps). Observed resource transfers rose from ~592 to ~623 kB. Tests covered native and reduced motion, the sound signal and mute path, command navigation, mobile overflow, and case studies. The approved-source screenshot set was kept intact. V8 captures are under screenshots/tmp. The 1200×630 social preview was refreshed separately. Publishing, DNS and legal sign-off remain pending.

## V9 ABYSS · local review
V8 approved and published as 45fa0b7 on main. Pages run 49350979670 succeeded. Verified the public homepage, legal page, XERO, notices and PDF. V9 extends that checkpoint on codex/v9-abyss only. New descent and depth lighting share the existing scene. Added a chapter rail, sculpture rotation control, adaptive score, local terminal and three Frontier simulations outside public project counts. Await explicit approval before publishing V9.

V9 verification passed lint, strict type checking, production build and 18 Chromium tests. The Pages subpath and simulated https://portfolio.example root both passed checks for all 17 sitemap entries, seven mobile routes at 320px and nested navigation. Sound-on header checks at 320, 360, 390, 768, 962 and 1024px showed zero horizontal overflow. Desktop Chromium measured 57.5–60 fps at 1440×900, DPR 1.5, with ~633 kB of resource transfers in one run. Refreshed public/og-image.png from the 1200×630 V9 render. Captures in screenshots/tmp stay local.

Review at http://localhost:3100/ in Cinematic mode. Use waveform → Replay intro for repeat visits. Check SECURITY.md for outstanding image permissions. Soundings is original synthesized audio, as the reference track could not be auditioned. No domain or DNS changes. V9 remains uncommitted pending review.

## V9 publication and security follow-up
V9 published as 3b95cd1 on main. Workflow 49355152039 succeeded and the public homepage contains Future Systems. Security follow-up removes remote artwork embeds while keeping source links, adds static CSP and referrer protection, validates cache destinations and limits CI write permissions. npm audit reports zero known vulnerabilities. External credential revocation still requires issuer access. No domain or DNS changes.

Security verification completed on 15 December 2026. Lint, strict types, production build and 18 regression tests passed. The hardened Pages export passed all 17 sitemap checks, seven mobile routes, nested navigation, cinematic WebGL and sound. An injected unapproved inline script was blocked. No unexpected browser errors occurred. Repository assets remain accessible through source links. Credential revocation and rights certification remain external responsibilities.

## V10 ABYSS OCEAN release
Stable rollback checkpoint codex/v9-production-checkpoint at f3997a2. One persistent MK scene follows measured section positions, with 1.27 scroll turns, raycast hold-and-drag, pointer capture, inertia and arrow/Home/Escape controls. Native vertical touch scrolling is retained. Added subtle caustics in the existing composite pass and depth-responsive original sound. Focused tests passed 3/3, measured 60 fps at high tier and DPR 1.5. User requested immediate release with no optional work. Retain GitHub Pages and PORTFOLIO_ORIGIN configuration. TXT ownership proof is publicly visible. Apex and www DNS were not yet resolving at the first cutover check. Final release result follows below.

V10.1 · 17 December 2026. GitHub Pages custom domain and HTTPS enforcement confirmed, PORTFOLIO_ORIGIN=https://mauryakandula.com. Root export, 17 sitemap pages, CSP injection rejection, lint, types, build and 19/19 Chromium tests passed. Desktop ~60 fps. npm audit reported zero vulnerabilities. ProfilePage/Person metadata verified. MK bounds adapt to aspect ratio and controls remain clickable. Stable rollback branch codex/v9-production-checkpoint (f3997a2) is on GitHub. To roll back, revert the V10 commits on main and redeploy with the same domain settings.

Search and sound release · Cinematic playback tries Web Audio on entry, with trusted gesture fallback, 2.5 second fade and persistent mute. Engineer Mode stays silent. Existing original Soundings score retained. ProfilePage references WebSite and Person. All 17 canonical pages returned 200. Production checks passed with 19 existing tests and two playback tests across runs, including simulated rejection on mobile Chromium. Search Console exclusions require owner report. GitHub reported certificate renewal pending for www.

## V11 Liquid Frontier | 17 December 2026
Implementation d543dd9 on codex/v11-liquid-frontier, promoted to main with these notes. Rollback checkpoint 2aa64ff. XERO OS replaces the OS concept across the exhibition, archive, skills, current work and Ask Maurya. Architecture and capabilities are planned. XERO companion remains separate. Added native snapping flagship rail and reversible scroll velocity MK mesh wave. Lint, typecheck, production build and Playwright passed. Smoke checks covered mouse drag, arrow navigation, wave recovery and 390px overflow.

Antigravity continuation — run git switch main, git pull --ff-only, git switch -c codex/v11-followup, then npm run dev (3100). For deeper dissolution extend monoVert in src/engine/shaders/display.ts using fluid displacement, update normals and Scene.tsx picking to match deformed geometry. Keep the existing clock, drag recovery and reduced motion. Before expanding src/ui/Flagships.tsx derive the count from slides and check touch momentum, focus and vertical scrolling on devices. Run npm run lint && npm run typecheck && npm run build && npm run test:e2e before release.

## V11.1 | MK / Pulse | 17 December 2026
Implementation c7ff826 on codex/v11-1-pulse. Release main includes this handoff. Rollback 8f507e3. Keep Stitch 12660486894044069897 and prior references.

- src/engine/monogramGeometry.ts pairs the two beveled extrusions with perimeter-mapped capped cylinders before shared subdivision. Projection yields overlapping ellipsoids in currentPos. Original position stays intact. In src/engine/shaders/display.ts monoVert bends them into one travelling current, shears analytic normals for reflection, then mixes by uLiquid. No extra render pass. Scene.tsx uses local capsule picking during flow and rest mesh raycasts.
- params.ocean controls speed saturation (1.35 kpx/s), 150ms hold, critically damped attack/release rates 19/6 per second and 0.68 grip limit. Same spring retains velocity across interruptions. Reduced motion resets flow.
- src/ui/Cursor.tsx marks + resolveMark control the SVG around the immediate hotspot. Shared ticker drives tail, loading spin and click/release pulses. Native editing, modal, touch, forced colors and reduced motion fallbacks. Press, focus, rail and hover feedback in globals.css and ocean.css. Flagships derives slide count.
- Local lint, typecheck, production build and 21/21 Playwright tests passed (1.4 min), including drag, interrupted flow and reformation, navigation and audio. Chromium MK rotation sample 60 FPS / 16.67 ms high tier 1.5 DPR, not a device guarantee. Separate 390px emulated swipe advanced 01 to 02 without Pulse. Desktop audio, disabled and rail marks verified. Finite targets on both tiers.
- Antigravity: git switch main && git pull --ff-only && git switch -c codex/pulse-followup. Run npm run dev on port 3100. Check physical iOS/Android frame pacing and edge-on rotations first. The lobes overlap rather than fuse topologically. Inspect central specular seam and intermediate folds before considering a shared implicit surface. Keep shader and capsule equations synchronized. Recheck side quad order if upgrading Three. Run npm run lint && npm run typecheck && npm run build && npm run test:e2e. Keep Pages workflow and PORTFOLIO_ORIGIN unchanged.

## V13 ABYSS CORE | Local Preview Ready | 17 December 2026
Branch `antigravity/v12-abyss-infinity` from `main` (`d5e0fc4`; rollback checkpoints `d83e669`, `8f507e3`, `codex/v11-1-pulse` preserved). See `ANTIGRAVITY_HANDOFF.md` for V13 sculpted multi-part `MK` (`aPart` core veins + twin orbital keel arcs), restored `MAURYA KANDULA` + `ENGINEERING / THE / UNEXPECTED.` hero, front-facing MK reform before rotation (`rotationY < 0.35`), monotonic sunlit-to-abyssal depth darkening (`--ocean-depth`), interactive `CoreDna` manifesto, `24/24` Playwright E2E pass (`57.4–60.0 FPS` high tier DPR `1.5`, `11,191px` mobile height), and static export verification.

## V12.5 ABYSS DESCENT | Production Release | 17 December 2026
Removed floating `buildOrbitalKeel` tubes (`src/engine/monogramGeometry.ts`) and replaced them with a precision-milled 6-shard interlocking smoked obsidian-titanium `MK` (`aPart` 0/1/2, stealth-chamfered armor facets, `aOrigin`, `aSpin`), centered 6-shard spatial intro assembly + `uIntroSweep` light sweep (`src/ui/Descent.tsx`, `src/scene/Scene.tsx`, `src/engine/shaders/display.ts`, `app/abyss.css`), 100% sliver-free GPU fluid dissolution (`meltFade` + `absorption >= 0.90`), synchronized 5-zone bathymetry (`SURFACE` -> `TWILIGHT` -> `MIDNIGHT` -> `ABYSS` -> `HADAL CORE` with luminous central orbital intelligence core & foreground marine-snow bokeh across `compositeFrag`, `.abyss-veil`, `Chapters.tsx`, and `sound.ts`), open-water hairline editorial styling (`app/ocean.css`), and expanded `CoreDna.tsx` with `05 Active R&D & Roadmap`. Verified `npm run lint` (0), `npm run typecheck` (0), `npm run build` (22/22), `STATIC_EXPORT=true` `scripts/check-export.mjs` (17/17 sitemap pages), and `npm run test:e2e` (24/24 passed, `58.67–59.96 FPS` high tier DPR `1.5`).
