# MAURYA / ZERO — Kandula Paul Saketh Maurya Portfolio

Interactive 3D software engineering and applied AI portfolio for **Kandula Paul Saketh Maurya** (`B.Tech Computer Science and Engineering`, Andhra University, 2023–2027).

- **Live Website**: https://mauryakandula.github.io/maurya-kandula-portfolio/
- **GitHub Profile**: https://github.com/MauryaKandula
- **Contact**: mauryakpsofficial@gmail.com

---

## Highlights

- **Real-Time GPU Fluid Simulation**: Half-float ping-pong WebGL2 Navier-Stokes solver (advection, vorticity confinement, viscosity diffusion, Jacobi pressure projection, analytic stream-function ambient drift, pointer velocity injection, and expanding click impulses).
- **3D Sculptural MK Monogram**: Procedural liquid-metal `MK` chrome sculpture rotating a full 360° around its vertical Y-axis across scroll (reversing smoothly on upward scroll) with independent pointer tilt, surface vertex deformation, and fluid refraction.
- **14 Verified Public Projects & 11 Deep Technical Case Studies**: Complete searchable archive filterable by 12 domains, technology, and completion status, paired with honest metrics, SVG architecture diagrams, and documented limitations.
- **15-Category Interactive Technical Skills Network**: Connects demonstrated technologies (and clearly separated *Currently Learning* areas) directly to shipped repository proof without invented skill percentages.
- **Engineering Lab (`/lab`)**: 8 interactive, offscreen-suspended client-side demonstrations (MLP forward pass, MediaPipe EAR/MAR landmarks, 2D curl-field advection, Web Crypto SHA-256 size-prefiltering, Colyseus WebSocket state sync, UCI Digit & Wholesale Clustering scorecards, and Desktop IPC).
- **Hiring Centre (`/hire`) & Ask Maurya Guide**: Two-click recruiter evaluation hub, downloadable 1-page ATS PDF (`/resume.pdf` + `/resume`), and a zero-API-key automated local portfolio guide.
- **Cinematic Mode & Engineer Mode**: Identical factual content across both modes; Engineer Mode unmounts WebGL/cursor for instant zero-animation reading, persisted in `localStorage` and honoring `prefers-reduced-motion`.

---

## Architecture & Stack

- **Framework**: Next.js 16 (App Router, static/SSG export compatible), React 19, TypeScript strict
- **Graphics & Motion**: Three.js `0.187`, React Three Fiber `9.8` (`frameloop="never"`), custom GLSL shaders, GSAP `3.15` + ScrollTrigger (`gsap.ticker` is the single animation clock)
- **Testing**: Playwright E2E, ESLint, TypeScript `tsc --noEmit`

See [ARCHITECTURE.md](./ARCHITECTURE.md), [DESIGN.md](./DESIGN.md), [PROJECT_INVENTORY.md](./PROJECT_INVENTORY.md), and [HANDOFF.md](./HANDOFF.md).

---

## Local Development

```bash
npm ci
node scripts/generate-resume-pdf.mjs
npm run dev
```

Open `http://localhost:3000` (append `?dev` in development mode for live `lil-gui` fluid/lighting/motion tuning controls; dev panel is stripped from production builds).

### Verification Commands

```bash
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

---

## Deployment

### GitHub Pages (Automated via GitHub Actions)

Pushing to `main` triggers [.github/workflows/deploy.yml](.github/workflows/deploy.yml), which builds a static Next.js export (`STATIC_EXPORT=true`, `NEXT_PUBLIC_BASE_PATH=/maurya-kandula-portfolio`) and deploys `./out` to GitHub Pages with HTTPS.

### Vercel (Alternative Zero-Config Host)

Import this repository directly into Vercel with default Next.js build settings (`npm run build`) and set `NEXT_PUBLIC_SITE_URL` to your Vercel domain (leaving `STATIC_EXPORT` unset so security headers and standard Next.js routing run natively).

---

## Adding Future Projects

The portfolio data layer is structured for zero-redesign expansion:

1. Add the verified project entry to `projects` in `src/data/projects.ts` (including `slug`, `status`, `categories`, `stack`, `repoUrl`, `limitationNote`, and `previewKind`).
2. Optionally add a full 15-section technical case study under `src/data/caseStudiesPart1.ts` or `src/data/caseStudiesPart2.ts` using the same `slug` (Next.js `generateStaticParams()` automatically generates `/work/<slug>`).
3. Link any newly used technologies in `src/data/skills.ts` and record full audit evidence in `PROJECT_INVENTORY.md`.
4. Run `npm run lint && npm run typecheck && npm run build && npm run test:e2e`.

---

## Licensing & Attribution

© 2026 Kandula Paul Saketh Maurya for original portfolio source code, shaders, geometry, and copy. Simplex 3D noise GLSL (`src/engine/shaders/display.ts`) uses Ashima/McEwan's MIT-licensed implementation. Open-source dependencies (`next`, `react`, `three`, `@react-three/fiber`, `gsap`) retain their respective upstream licenses.
