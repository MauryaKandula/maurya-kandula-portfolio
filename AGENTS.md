# AGENTS.md
- Stack: Next.js 16, React 19, TypeScript strict, three 0.187, @react-three/fiber 9.8, GSAP 3.15. Do not add libraries without a written reason in ARCHITECTURE.md.
- ONE animation clock: `src/engine/clock.ts` (gsap.ticker). Never call requestAnimationFrame elsewhere. R3F runs `frameloop="never"`.
- Tunables live in `src/engine/params.ts`; the dev panel (`?dev`, dev builds only) edits them.
- Every GPU resource needs a dispose path (see `FluidSim.dispose/resize`).
- Never invent facts about Maurya (employment, metrics, users, certificates). Content lives in `src/content.ts`.
- Do not push, deploy or purchase without owner approval.
- Checks before finishing: `npm run lint && npm run typecheck && npm run build && npm run test:e2e`.
- Write files UTF-8 without BOM.