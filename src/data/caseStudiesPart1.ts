import type { CaseStudy } from "./types";

export const caseStudiesPart1: Record<string, CaseStudy> = {
  xero: {
    slug: "xero",
    title: "XERO",
    subtitle: "AI Voice & Desktop Companion + XERO Studio",
    status: "Working Prototype",
    categories: ["Artificial Intelligence", "Desktop", "Full-Stack"],
    previewKind: "xero",
    problemStatement:
      "Always-available voice/AI companions often either ship bloated multi-hundred-megabyte binaries, leak API keys into browser bundles, or fail silently when offline or when local LLMs are stopped.",
    solution:
      "Built a lightweight React/Vite PWA paired with an Express proxy (`server.ts`) around a centered OLED Dynamic Island (`DynamicIsland.tsx`) and an independent, zero-idle-cost `XERO Studio` (`/?window=studio`).",
    overview:
      "XERO combines a 16-emotion interactive assistant (`XeroFace.tsx`), full-duplex 16kHz PCM Gemini Live voice streaming with barge-in flush, local Ollama/LM Studio routing, and a deterministic 100% offline engine (`offlineEngine.ts`) for timers, reminders, arithmetic, and ambient synth audio.",
    architectureSummary:
      "A shared singleton store (`src/core/store.ts` backed by `useSyncExternalStore`, `localStorage`, and `BroadcastChannel`) synchronizes state between the top Dynamic Island bar and standalone pop-out XERO Studio without duplicating inference clients.",
    architectureNodes: [
      { id: "island", label: "Dynamic Island", sublabel: "XeroFace + AudioWorklet", x: 30, y: 80, w: 170, accent: "cyan" },
      { id: "store", label: "Shared Store", sublabel: "BroadcastChannel + LS", x: 245, y: 80, w: 165, accent: "blue" },
      { id: "studio", label: "XERO Studio", sublabel: "/?window=studio", x: 245, y: 185, w: 165, accent: "neutral" },
      { id: "router", label: "aiClient Router", sublabel: "Auto / Offline / Local / Cloud", x: 455, y: 80, w: 185, accent: "blue" },
      { id: "offline", label: "Offline Core", sublabel: "Timers, Math, Synth", x: 455, y: 185, w: 185, accent: "neutral" },
      { id: "server", label: "Express server.ts", sublabel: "Gemini SSE + Ollama Proxy", x: 685, y: 80, w: 175, accent: "cyan" },
    ],
    architectureEdges: [
      { from: "island", to: "store", label: "events" },
      { from: "store", to: "studio", label: "sync" },
      { from: "store", to: "router", label: "prompt" },
      { from: "router", to: "offline", label: "fallback" },
      { from: "router", to: "server", label: "/api/ai/*" },
    ],
    technologySelection: [
      { tech: "Web Audio AudioWorklet + ScriptProcessorNode fallback", role: "16kHz PCM capture", rationale: "Avoids main-thread UI stutters during voice streaming while maintaining compatibility across older WebViews." },
      { tech: "Express server.ts + @google/genai", role: "Server-side SSE & Live proxy", rationale: "Keeps GEMINI_API_KEY strictly on the server instead of exposing secrets in browser JavaScript." },
      { tech: "useSyncExternalStore + BroadcastChannel", role: "Multi-window state", rationale: "Keeps Dynamic Island and pop-out XERO Studio synchronized with zero Redux boilerplate." },
      { tech: "vite-plugin-pwa (NetworkOnly for /api/*)", role: "Installable app shell", rationale: "Allows desktop PWA installation while preventing audio streams and transcripts from leaking into offline caches." },
    ],
    implementationDetails: [
      "16-emotion visual state machine (`src/core/emotions.ts`) driving `XeroFace.tsx` eye geometry and status cues.",
      "Deterministic `offlineEngine.ts` handles timers, reminders, clipboard shelf, ambient Web Audio synth, and arithmetic with zero network dependency.",
      "Local LLM adapter probes Ollama (`/api/tags`, `/api/chat`) and OpenAI-compatible servers like LM Studio (`/v1/models`, `/v1/chat/completions`).",
      "XERO Studio suspends completely when closed so background idle render cost stays near zero.",
    ],
    dataFlow: [
      "Microphone audio enters `pcm-capture-worklet.js` at 16kHz PCM or falls back to `ScriptProcessorNode`.",
      "User speech or text routes through `aiClient.ts` based on active mode (`Auto`, `Offline`, `Local LLM`, `Gemini`).",
      "In Live mode, speaking over playback triggers immediate barge-in interruption and audio buffer flush.",
      "Responses and emotion transitions broadcast over `BroadcastChannel` to any open Studio window.",
    ],
    engineeringDecisions: [
      { decision: "Server-only API key boundary", reasoning: "Eliminates user-facing key input fields in browser state and prevents accidental bundle leakage." },
      { decision: "Deterministic offline-first routing", reasoning: "Ensures core productivity actions (timers, reminders, notes) still work when cloud/local models are unreachable." },
    ],
    challengesAndTradeoffs: [
      { challenge: "Portable web bundle vs. signed OS installer", tradeoff: "`npm run package` builds `release/XERO-Desktop-Suite.zip` (unsigned portable source + assets) rather than maintaining paid code-signing certificates for native OS installers." },
      { challenge: "PWA caching vs. live voice streams", tradeoff: "Explicit `NetworkOnly` rules prevent stale `/api/*` responses at the cost of requiring connectivity for cloud Gemini mode." },
    ],
    testingAndEvaluation: "Core logic verified via Node `tsx --test src/core/*.test.ts` and strict TypeScript checking (`tsc --noEmit`).",
    actualResults: [
      { metric: "Audio Pipeline", value: "16kHz PCM + Barge-In", context: "AudioWorklet capture with automatic ScriptProcessorNode fallback" },
      { metric: "Inference Routing", value: "4 Modes", context: "Auto, Offline Core, Local LLM (Ollama/LM Studio), Server Gemini" },
      { metric: "Emotion Machine", value: "16 States", context: "Driven by src/core/emotions.ts inside XeroFace.tsx" },
    ],
    limitations: [
      "Packaged output (`release/XERO-Desktop-Suite.zip`) is an unsigned portable archive, not a signed native Windows/macOS installer.",
      "Cloud Gemini and Live voice features require a valid server-side `GEMINI_API_KEY` in `.env`.",
    ],
    futureImprovements: [
      "Signed Electron/Tauri wrapper if native global OS hotkeys and code-signed installation become required.",
      "Automated end-to-end audio loopback tests across Chrome and Edge.",
    ],
    visualAssets: [
      { label: "Dynamic Island & Voice Architecture", note: "Derived directly from Xero docs/ARCHITECTURE.md" },
    ],
    links: { repo: "https://github.com/MauryaKandula/Xero" },
  },

  "cyber-notes": {
    slug: "cyber-notes",
    title: "CyberNotes",
    subtitle: "Hardware-Accelerated Neon Sticky Notes for Windows (v2.1.0)",
    status: "Released",
    categories: ["Desktop", "Developer Tools"],
    previewKind: "cyber-notes",
    problemStatement:
      "Standard desktop note apps often exhibit sluggish drag frames on 144Hz+ Windows displays, mix rich text and freehand sketches poorly, and risk data corruption on abrupt shutdowns.",
    solution:
      "Built a native PyQt6 Windows application leveraging OS compositor move/resize hooks (`startSystemMove`), a smooth gliding caret, inline URL/#tag parsing, freehand ink, and SQLite WAL persistence.",
    overview:
      "Published as GitHub Release `v2.1.0` with both a standalone `CyberNotes.exe` and `CyberNotes-v2.1.0-Windows-Setup.zip` containing a 1-click `Setup.bat` shortcut installer.",
    architectureSummary:
      "PyQt6 frameless translucent windows (`cyber_notes.py`) manage rich-text editing and an overlaid vector ink layer while persisting notes, positions, themes, and deleted-note history into SQLite WAL.",
    architectureNodes: [
      { id: "win", label: "PyQt6 Frameless Note", sublabel: "startSystemMove / 8-edge", x: 40, y: 80, w: 190, accent: "cyan" },
      { id: "editor", label: "Rich Text + Caret", sublabel: "URL & #tag Highlighter", x: 270, y: 40, w: 190, accent: "blue" },
      { id: "ink", label: "Freehand Ink Layer", sublabel: "Vector Stroke Overlay", x: 270, y: 145, w: 190, accent: "neutral" },
      { id: "db", label: "SQLite WAL Store", sublabel: "Notes, Themes, Trash", x: 510, y: 92, w: 190, accent: "blue" },
    ],
    architectureEdges: [
      { from: "win", to: "editor", label: "input" },
      { from: "win", to: "ink", label: "pointer" },
      { from: "editor", to: "db", label: "WAL commit" },
      { from: "ink", to: "db", label: "strokes" },
    ],
    technologySelection: [
      { tech: "Python + PyQt6", role: "Native GPU-composited desktop UI", rationale: "Gives direct access to Qt6 windowing (`startSystemMove`) for 144Hz+ smooth dragging without Electron RAM overhead." },
      { tech: "SQLite (WAL mode)", role: "Local persistence & note restore", rationale: "Write-Ahead Logging prevents database lock contention and preserves note state on sudden app closes." },
      { tech: "Standalone x64 EXE + Setup.bat", role: "End-user distribution", rationale: "Lets Windows users launch directly without configuring a Python environment." },
    ],
    implementationDetails: [
      "Native OS compositor window move and 8-edge resize hooks eliminate custom drag-event jitter.",
      "Live inline syntax parsing turns URLs clickable and highlights `#tags` as you type.",
      "Soft-deletion trash and note restoration prevent accidental loss of active sticky notes.",
      "Multiple neon theme presets and adjustable translucent glass appearance.",
    ],
    dataFlow: [
      "User types text or draws freehand strokes inside a frameless PyQt6 note window.",
      "Syntax highlighter scans active blocks for URLs and `#tag` tokens.",
      "Debounced state commits write note contents, geometry, and ink strokes to SQLite WAL.",
    ],
    engineeringDecisions: [
      { decision: "OS compositor hooks over manual mousemove geometry", reasoning: "Manual Python `move()` loops drop frames on 144Hz monitors; `startSystemMove` hands motion directly to DWM." },
      { decision: "Local SQLite WAL over flat JSON files", reasoning: "Atomic commits avoid truncated note files during unexpected Windows reboots." },
    ],
    challengesAndTradeoffs: [
      { challenge: "Windows-specific DWM ergonomics vs. cross-platform parity", tradeoff: "Optimized specifically for Windows 10/11 desktop workflows (`CyberNotes.exe` + `Setup.bat`) rather than macOS/Linux packaging." },
    ],
    testingAndEvaluation: "Published verified release `v2.1.0` (`CyberNotes.exe` and `CyberNotes-v2.1.0-Windows-Setup.zip`) on GitHub Releases.",
    actualResults: [
      { metric: "Release Tag", value: "v2.1.0", context: "Published 2026-11-05 with native x64 EXE and Setup ZIP" },
      { metric: "Persistence", value: "SQLite WAL", context: "Local crash-safe storage with trash restoration" },
    ],
    limitations: [
      "Windows-targeted desktop application; macOS/Linux builds are not packaged.",
      "Local-only SQLite persistence with no cloud sync across devices.",
    ],
    futureImprovements: [
      "Optional encrypted JSON/Markdown export & backup folder watcher.",
      "Automated PyQt6 headless widget tests in CI.",
    ],
    visualAssets: [
      { label: "CyberNotes Vector Icon", src: "https://raw.githubusercontent.com/MauryaKandula/cyber-notes/main/assets/cybernotes.svg", note: "Official repository SVG mark" },
    ],
    links: {
      repo: "https://github.com/MauryaKandula/cyber-notes",
      release: "https://github.com/MauryaKandula/cyber-notes/releases/tag/v2.1.0",
    },
  },

  toolforge: {
    slug: "toolforge",
    title: "ToolForge",
    subtitle: "Five-Module Developer Workflow Platform (Development Preview)",
    status: "Development Preview",
    categories: ["Full-Stack", "Developer Tools", "Automation"],
    previewKind: "toolforge",
    problemStatement:
      "Students and early-career engineers switch between separate tools for codebase exploration, DSA interview drills, job-fit resume tailoring, portfolio generation, and freelance proposals.",
    solution:
      "Architected a unified React 19 + Express 4 + Node.js 24 `node:sqlite` monorepo housing five cohesive first-party workflows (`RepoLens`, `InterviewLab`, `PlacementForge`, `PortfolioDeploy`, `FreelanceOS`).",
    overview:
      "ToolForge demonstrates full-stack engineering boundaries cleanly: typed client pages, an ACID local SQLite database without background daemon bloat, Vitest test suites per tool, and a documented development-preview boundary around Razorpay checkout.",
    architectureSummary:
      "Vite 8 React SPA (`ToolForge/src/client`, dev port 5173) proxies `/api` to an Express 4 server (`ToolForge/src/server`, port 3005) backed directly by Node 24's built-in `node:sqlite` module.",
    architectureNodes: [
      { id: "client", label: "React 19 + Vite 8", sublabel: "5 Workflow Pages", x: 30, y: 80, w: 185, accent: "cyan" },
      { id: "api", label: "Express 4 API", sublabel: "Port 3005 + JWT Auth", x: 260, y: 80, w: 185, accent: "blue" },
      { id: "sqlite", label: "Node 24 node:sqlite", sublabel: "Zero-daemon ACID DB", x: 495, y: 35, w: 185, accent: "blue" },
      { id: "pay", label: "Razorpay Handler", sublabel: "Preview-gated HMAC verify", x: 495, y: 145, w: 185, accent: "neutral" },
    ],
    architectureEdges: [
      { from: "client", to: "api", label: "/api/*" },
      { from: "api", to: "sqlite", label: "SQL" },
      { from: "api", to: "pay", label: "order/webhook" },
    ],
    technologySelection: [
      { tech: "Node.js 24 built-in node:sqlite", role: "In-process relational DB", rationale: "Delivers ACID relational queries with zero external Postgres/Redis daemons or native C++ build headaches." },
      { tech: "React 19 + TypeScript + Tailwind CSS 4", role: "Modular SPA UI", rationale: "Strict component boundaries for each workflow page and shared schemas." },
      { tech: "Vitest", role: "Per-module verification", rationale: "Dedicated unit/workflow suites (`repolens`, `interviewlab`, `placementforge`, `portfoliodeploy`, `freelanceos`)." },
    ],
    implementationDetails: [
      "RepoLens: parses local text manifests or bundled sample trees to infer likely stack and setup guides (explicitly offline—no live GitHub crawl).",
      "InterviewLab: topic-filtered DSA practice and progress tracking.",
      "PlacementForge: analyzes job descriptions against developer resume sections for keyword coverage.",
      "PortfolioDeploy & FreelanceOS: exports static GitHub Pages portfolio bundles and organizes proposals, milestones, and invoices.",
    ],
    dataFlow: [
      "User selects one of the five tools in the React client.",
      "Structured payloads persist through Express routes to local `node:sqlite` tables.",
      "Server-side Razorpay order & raw-body webhook validation exist in code, guarded behind env credentials.",
    ],
    engineeringDecisions: [
      { decision: "In-process node:sqlite over Dockerized Postgres", reasoning: "Keeps local development startup instantaneous and self-contained." },
      { decision: "Explicit Development Preview classification", reasoning: "Avoids fabricating creator sales, live payouts, or active merchant checkout without verified merchant credentials." },
    ],
    challengesAndTradeoffs: [
      { challenge: "Marketplace breadth vs. verified payment state", tradeoff: "Built full server-side order/signature/webhook verification logic, while clearly disabling live storefront payouts and recurring billing in this preview." },
    ],
    testingAndEvaluation: "Includes five per-tool Vitest test files (`src/tests/*.test.ts`) plus strict build (`npm test && npm run build`).",
    actualResults: [
      { metric: "Workflow Modules", value: "5 First-Party Apps", context: "RepoLens, InterviewLab, PlacementForge, PortfolioDeploy, FreelanceOS" },
      { metric: "Test Coverage Scope", value: "5 Vitest Suites", context: "Dedicated test suite per workflow tool" },
    ],
    limitations: [
      "Development preview: no live storefront listings, live merchant payments, recurring memberships, or creator payouts are active.",
      "RepoLens inspects local manifests/samples only and does not fetch remote GitHub URLs.",
    ],
    futureImprovements: [
      "Sandbox test verification against Razorpay merchant test credentials.",
      "Optional authenticated GitHub tree import for RepoLens.",
    ],
    visualAssets: [
      { label: "Five-Module Architecture", note: "Verified from ToolForge/README.md and ToolForge/FEATURED_TOOLS.md" },
    ],
    links: { repo: "https://github.com/MauryaKandula/Web-dev/tree/main/ToolForge" },
  },

  deepguard: {
    slug: "deepguard",
    title: "DeepGuard",
    subtitle: "Local Face-Crop Deepfake Screening & Grad-CAM Lab",
    status: "Experimental Research",
    categories: ["Computer Vision", "Artificial Intelligence", "Machine Learning", "Research"],
    previewKind: "deepguard",
    problemStatement:
      "Experimental deepfake detectors often run only in notebooks without face-extraction preprocessing, explainability heatmaps, or honest reporting of pilot sample limitations.",
    solution:
      "Engineered a modular Python pipeline (`deepguard/`) pairing OpenCV YuNet face detection, a Keras EfficientNetB0 classifier, Grad-CAM visual heatmaps, and a Flask-SocketIO review dashboard.",
    overview:
      "Supports single-image inspection with Grad-CAM overlays, sampled video review with timestamped flags, and a loopback webcam adapter. All limitations and exact pilot sample counts are documented in STATUS.md and docs/report.md.",
    architectureSummary:
      "Media enters `deepguard/media.py`, passes through OpenCV YuNet (`face_detection_yunet_2023mar.onnx`) in `vision.py`, scores via `EfficientNetB0` + Grad-CAM in `scoring.py`, and streams updates over Flask-SocketIO.",
    architectureNodes: [
      { id: "media", label: "Image / Video / Cam", sublabel: "deepguard/media.py", x: 30, y: 80, w: 170, accent: "neutral" },
      { id: "yunet", label: "OpenCV YuNet", sublabel: "Face Crop Extraction", x: 245, y: 80, w: 165, accent: "cyan" },
      { id: "effnet", label: "EfficientNetB0", sublabel: "Keras + Grad-CAM", x: 455, y: 80, w: 175, accent: "blue" },
      { id: "ui", label: "Flask-SocketIO UI", sublabel: "SQLite History (Port 5001)", x: 675, y: 80, w: 185, accent: "blue" },
    ],
    architectureEdges: [
      { from: "media", to: "yunet", label: "frames" },
      { from: "yunet", to: "effnet", label: "face crops" },
      { from: "effnet", to: "ui", label: "score + heatmap" },
    ],
    technologySelection: [
      { tech: "OpenCV YuNet ONNX", role: "Lightweight face detector", rationale: "Deterministic local face localization with checked SHA-256 asset verification (`fetch_assets.py`)." },
      { tech: "Keras EfficientNetB0 + Grad-CAM", role: "Binary scoring & attribution", rationale: "Highlights facial regions driving classifier activations rather than returning an unexplainable scalar." },
      { tech: "Flask-SocketIO (Eventlet)", role: "Live dashboard updates", rationale: "Streams per-frame progress and video timestamp alerts cleanly to the browser." },
    ],
    implementationDetails: [
      "Dataset audit helper (`scripts/inspect_dataset.py`) prepares deterministic balanced subsets from Kaggle *140k Real and Fake Faces v2*.",
      "Photo mode generates a Grad-CAM visual attribution panel alongside confidence readout.",
      "Video mode samples frames and emits a timestamped review list (`check_live.py` verified 6 samples / 3 flags on test clip).",
      "Excludes trained weights from Git; dashboard gracefully disables scoring when `models/model.h5` is absent.",
    ],
    dataFlow: [
      "Input photo or sampled video frame is normalized and scanned by YuNet for faces.",
      "Each detected face crop is resized and scored by EfficientNetB0; Grad-CAM computes spatial gradient attribution.",
      "Prediction metadata persists to local SQLite and streams via Socket.IO to the loopback dashboard.",
    ],
    engineeringDecisions: [
      { decision: "Honest pilot reporting over inflated generalization claims", reasoning: "A 256-portrait pilot demonstrates end-to-end mechanics, not production forensic readiness." },
      { decision: "Strict separation of weights from source repo", reasoning: "Avoids bloating Git history and requires explicit reproducible training or verified `model.h5` + `metadata.json` pairing." },
    ],
    challengesAndTradeoffs: [
      { challenge: "Small pilot dataset vs. modern generative manipulation", tradeoff: "Pilot evaluated on 50 test portraits (`70%` after detection, `72%` raw); modern diffusion face swaps and social-media compression are unvalidated." },
    ],
    testingAndEvaluation: "21 `pytest` checks pass (`STATUS.md` D0); HTTP 200 checks across all 5 routes; live smoke inference verified on portrait and sampled `.avi` clip.",
    actualResults: [
      { metric: "Detected Face-Crop Accuracy (Pilot)", value: "70%", context: "50-image pilot test set after YuNet face detection (72% raw portrait)" },
      { metric: "Pilot Split Size", value: "256 / 50 / 50", context: "Balanced Kaggle 140k Real & Fake Faces subset (train / val / test)" },
      { metric: "Unit Verification", value: "21 pytest checks", context: "Verified with uv pip check across 73 packages" },
    ],
    limitations: [
      "Small experimental pilot (`n=50` test); NOT a reliable real-world deepfake detector.",
      "Cannot establish identity, liveness, or social-media provenance.",
      "Full 140k dataset training, physical camera volunteer checks, and p95 latency benchmarks remain pending.",
    ],
    futureImprovements: [
      "Train and evaluate across full balanced splits including compressed social-media video.",
      "Benchmark end-to-end p95 frame inference latency on GPU and CPU.",
    ],
    visualAssets: [
      { label: "Application Architecture Diagram", src: "https://raw.githubusercontent.com/MauryaKandula/deepguard-ai/main/docs/diagrams/application.svg", note: "Repository diagram from docs/diagrams/application.svg" },
      { label: "Pilot Learning Curves", src: "https://raw.githubusercontent.com/MauryaKandula/deepguard-ai/main/docs/diagrams/learning-curves.png", note: "Actual pilot curves from docs/diagrams/learning-curves.png" },
    ],
    links: { repo: "https://github.com/MauryaKandula/deepguard-ai" },
  },

  "ryft-io": {
    slug: "ryft-io",
    title: "RYFT.io",
    subtitle: "Real-Time Multiplayer Cyberpunk Space Arena (Pocket Fleet)",
    status: "Working Prototype",
    categories: ["Game Development", "Full-Stack", "Android and Mobile"],
    previewKind: "ryft-io",
    problemStatement:
      "Browser multiplayer arenas often suffer from client-authoritative desync or heavy sprite/audio downloads that hurt mobile load times.",
    solution:
      "Built a React + TypeScript arena paired with a server-authoritative Colyseus WebSocket room (`FleetIoRoom.ts`), procedural vector ship rendering (`PocketFleetArt.tsx`), and synthesized Web Audio (`soundEngine.ts`).",
    overview:
      "Players pick from three factions (`Vanguard Synapse`, `Nexus Protocol`, `Xeno-Helix`), customize cannon and homing-missile loadouts in the Mothership hangar, and compete in real-time sector matches.",
    architectureSummary:
      "Client arena (`realtimeArena.ts`) communicates via `colyseusClient.ts` over WebSockets to Node/Express + Colyseus (`FleetIoRoom.ts`, `FleetRoomState.ts`), with Capacitor configured for mobile packaging.",
    architectureNodes: [
      { id: "client", label: "React + Canvas Arena", sublabel: "PocketFleetArt + WebAudio", x: 30, y: 80, w: 195, accent: "cyan" },
      { id: "ws", label: "Colyseus WebSockets", sublabel: "colyseusClient.ts", x: 270, y: 80, w: 185, accent: "blue" },
      { id: "room", label: "FleetIoRoom Server", sublabel: "Authoritative FleetRoomState", x: 500, y: 80, w: 205, accent: "blue" },
      { id: "mobile", label: "Capacitor Bridge", sublabel: "mobileBridge.ts", x: 30, y: 185, w: 195, accent: "neutral" },
    ],
    architectureEdges: [
      { from: "client", to: "ws", label: "inputs" },
      { from: "ws", to: "room", label: "state patches" },
      { from: "mobile", to: "client", label: "touch/shell" },
    ],
    technologySelection: [
      { tech: "Colyseus + Express", role: "Authoritative multiplayer state", rationale: "Provides delta-compressed room state synchronization (`FleetRoomState`) over WebSockets." },
      { tech: "Procedural Vector Art & Web Audio", role: "Ships & combat SFX", rationale: "Eliminates third-party asset bloat while keeping visual identity crisp across resolutions." },
      { tech: "Capacitor", role: "Mobile packaging config", rationale: "Wraps the same React/TypeScript arena for mobile targets." },
    ],
    implementationDetails: [
      "Three distinct factions (`Vanguard Synapse`, `Nexus Protocol`, `Xeno-Helix`) with hangar upgrades.",
      "Weapon loadouts covering primary cannons and homing missiles.",
      "Dedicated multiplayer unit verification (`tests/multiplayer.test.ts`) and Dockerfile deployment config.",
    ],
    dataFlow: [
      "Player steering, thrust, and fire commands dispatch to `FleetIoRoom` via `colyseusClient.ts`.",
      "Server room simulates authoritative ship positions, projectiles, and leaderboard scores.",
      "Delta state patches stream back to clients for interpolated Canvas rendering and procedural audio triggers.",
    ],
    engineeringDecisions: [
      { decision: "Procedural art & Web Audio synthesis", reasoning: "Zero external audio files to fetch and clear IP ownership documented in `ASSET_LICENSES.md`." },
      { decision: "Server-authoritative Colyseus rooms", reasoning: "Prevents client-side score/hit manipulation inherent to peer-broadcast setups." },
    ],
    challengesAndTradeoffs: [
      { challenge: "Multiplayer backend requirement", tradeoff: "Static hosting (e.g., GitHub Pages) cannot run live Colyseus WebSocket rooms; requires Node.js server or Docker deployment." },
    ],
    testingAndEvaluation: "Includes `tests/multiplayer.test.ts` validating multiplayer room and state mechanics.",
    actualResults: [
      { metric: "Factions & Weapons", value: "3 Factions · 2 Weapon Classes", context: "Vanguard Synapse, Nexus Protocol, Xeno-Helix; cannons & homing missiles" },
      { metric: "Multiplayer Sync", value: "Colyseus WebSockets", context: "Server-authoritative FleetIoRoom + FleetRoomState" },
    ],
    limitations: [
      "Requires running Node.js/Colyseus server for live matches (not purely static).",
    ],
    futureImprovements: [
      "Public hosted Colyseus server instance with automated matchmaking latency telemetry.",
    ],
    visualAssets: [
      { label: "RYFT.io Hangar & Start Screen", src: "https://raw.githubusercontent.com/MauryaKandula/MauryaKandula/main/assets/ryft-io-preview.png", note: "Official preview asset from MauryaKandula profile repo" },
    ],
    links: { repo: "https://github.com/MauryaKandula/Ryft.io" },
  },

  "angel-x": {
    slug: "angel-x",
    title: "Angel X",
    subtitle: "Compact Transparent Desktop AI HUD & Local Whisper STT (v1.0.0)",
    status: "Released",
    categories: ["Artificial Intelligence", "Desktop"],
    previewKind: "angel-x",
    problemStatement:
      "Context-switching into browser tabs for quick documentation lookups or live speech transcription interrupts developer focus and drains accessibility ergonomics.",
    solution:
      "Built a crisp, zero-blur 75px floating Electron desktop HUD for Windows and Linux supporting multi-provider BYOK model routing and a local `whisper.cpp` speech-to-text sidecar.",
    overview:
      "Angel X focuses on legitimate personal desktop productivity, accessibility overlays, adjustable 0–100% transparency, and consent-based local audio transcription without mandatory cloud audio uploads.",
    architectureSummary:
      "Electron `main.js` and `preload.js` manage a frameless top-edge `BrowserWindow` and spawn a verified `whisper.cpp` sidecar fed by `AudioWorklet` PCM capture in the renderer.",
    architectureNodes: [
      { id: "hud", label: "75px Electron HUD", sublabel: "renderer/index.html + CSS", x: 30, y: 80, w: 185, accent: "cyan" },
      { id: "ipc", label: "Preload & Main IPC", sublabel: "main.js / preload.js", x: 260, y: 80, w: 185, accent: "blue" },
      { id: "whisper", label: "whisper.cpp Sidecar", sublabel: "Local Speech-to-Text", x: 495, y: 35, w: 195, accent: "blue" },
      { id: "gateway", label: "BYOK Model Gateway", sublabel: "User-Configured Providers", x: 495, y: 145, w: 195, accent: "neutral" },
    ],
    architectureEdges: [
      { from: "hud", to: "ipc", label: "audio / prompt" },
      { from: "ipc", to: "whisper", label: "PCM stream" },
      { from: "ipc", to: "gateway", label: "REST / SSE" },
    ],
    technologySelection: [
      { tech: "Electron + Node.js", role: "Cross-platform desktop HUD", rationale: "Enables Windows x64 installer + Linux AppImage builds from a single JS codebase." },
      { tech: "whisper.cpp runtime sidecar", role: "Local speech recognition", rationale: "Keeps transcription local on user hardware with build-time verification scripts (`verify-whisper-runtime.js`)." },
      { tech: "AudioWorklet (`audio-worklet-processor.js`)", role: "Low-latency audio capture", rationale: "Captures clean PCM buffers off the UI thread." },
    ],
    implementationDetails: [
      "Ultra-compact 75px top-pinned floating bar with crisp obsidian contrast (no muddy blur smearing).",
      "Multi-provider BYOK AI model matrix configured by the user.",
      "Automated GitHub Actions CI and release pipelines packaging Windows EXE/ZIP and Linux x86_64/arm64 AppImages.",
    ],
    dataFlow: [
      "Consent-based audio input is captured via `AudioWorklet` and forwarded across Electron IPC.",
      "Local `whisper.cpp` transcribes speech segments into text inside the HUD.",
      "User queries dispatch to the selected user-configured AI provider.",
    ],
    engineeringDecisions: [
      { decision: "Sidecar verification scripts (`prepare-whisper-runtime.js`)", reasoning: "Ensures native speech binaries match target architecture before Electron Builder packages installers." },
      { decision: "Zero-blur sharp RGBA styling", reasoning: "Avoids desktop compositor smearing over dark IDEs and video players." },
    ],
    challengesAndTradeoffs: [
      { challenge: "Bundling native whisper.cpp binaries across OS targets", tradeoff: "Handled via explicit per-platform `electron-builder.cjs` rules and post-pack scripts." },
    ],
    testingAndEvaluation: "GitHub Actions CI (`ci.yml`) and 562-test suite documented in repository (`v1.0.0` released 2026-11-06).",
    actualResults: [
      { metric: "Release Tag", value: "v1.0.0", context: "Windows x64 Setup/Portable + Linux x86_64/arm64 AppImages" },
      { metric: "Footprint", value: "75px HUD Bar", context: "Minimal collapsed desktop overlay" },
    ],
    limitations: [
      "Requires user-supplied API keys or local endpoint for LLM completions.",
      "Designed strictly for personal productivity, accessibility, and consent-based transcription.",
    ],
    futureImprovements: [
      "Unified TypeScript migration across renderer and Electron main modules.",
    ],
    visualAssets: [
      { label: "Angel X App Icon", src: "https://raw.githubusercontent.com/MauryaKandula/angel-x/main/build-resources/icon.png", note: "Repository icon asset" },
    ],
    links: {
      repo: "https://github.com/MauryaKandula/angel-x",
      release: "https://github.com/MauryaKandula/angel-x/releases/tag/v1.0.0",
    },
  },
};
