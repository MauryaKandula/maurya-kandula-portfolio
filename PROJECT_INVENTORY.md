# Project Inventory — Kandula Paul Saketh Maurya (MAURYA / ZERO)

> **Audit Scope & Verification Policy**: Compiled from public GitHub repositories (`github.com/MauryaKandula`), repository `README.md` / `STATUS.md` / `results/` files, and authorized local project documentation. Every entry uses verified classification labels and factual limitations. Private/unpublished local workspaces and unlocated historical names are explicitly separated and excluded from public portfolio presentation.

---

## Classification Legend

- **Released** — Packaged public release with downloadable artifacts / release tags.
- **Deployed** — Live hosted web application or published public profile deployment.
- **Working Prototype** — Functional codebase with verifiable interactive workflows and tests.
- **Development Preview** — Multi-module build demonstrating full architecture; commercial/production features inactive.
- **Experimental Research** — Empirical CV/ML prototype with documented pilot scope and constraints.
- **Academic Project** — Coursework or internship benchmark with reproducible scripts and evaluation metrics.
- **Concept** — Architectural direction without a standalone implementation.
- **Archived** — Early build superseded or retained for historical reference.
- **Private — Not for Publication** — Local workspace/utility excluded from public portfolio routes.
- **Verification Required** — Referenced historically without verified source/artifacts in the authorized audit scope.

---

## A. Public Verified Projects (14 Portfolio Entries)

### 1. XERO
- **Alternative names / versions**: `PROJECT XERO`, XERO Desktop Suite
- **Category**: Artificial Intelligence · Desktop · Full-Stack
- **Classification**: `Working Prototype`
- **Problem addressed**: Unifies always-accessible desktop voice/chat assistance, deterministic offline utilities, local LLMs, and cloud Gemini Live streaming inside a lightweight floating Dynamic Island without exposing server API keys to client JavaScript.
- **Actual functionality**: Top-center OLED Dynamic Island (`DynamicIsland.tsx`), 16-emotion `XeroFace.tsx` state machine, voice wake/dictation (`AudioWorklet` 16kHz PCM capture + `ScriptProcessorNode` fallback), barge-in Gemini Live voice streaming, timers/reminders/ambient synth offline core, and independent `XERO Studio` (`/?window=studio`, zero render cost when closed).
- **Technology stack**: React, TypeScript, Vite PWA (`vite-plugin-pwa`), Express (`server.ts`), Web Audio API, `BroadcastChannel`, `@google/genai`, Ollama / LM Studio HTTP adapters.
- **Architecture**: Shared singleton store (`useSyncExternalStore` + `localStorage` + `BroadcastChannel`) coordinating `DynamicIsland`, `XeroStudioWindow`, `offlineEngine.ts`, and `aiClient.ts` routing (`Auto` / `Offline` / `Local LLM` / `Gemini` SSE).
- **My contribution**: End-to-end architecture, Dynamic Island & 16-emotion UI, audio worklet pipeline, local/cloud routing, Studio configuration window, and core unit tests.
- **Repository link**: https://github.com/MauryaKandula/Xero
- **Live demo / release**: Local PWA (`npm run build && npm start`); `npm run package` produces unsigned `release/XERO-Desktop-Suite.zip`.
- **Testing evidence**: Core unit tests via `tsx --test src/core/*.test.ts` and strict `tsc --noEmit` (`npm run lint`).
- **Measured results**: Deterministic offline skills and server-proxied SSE/Live voice routing verified in repo documentation (`docs/ARCHITECTURE.md`, `docs/CAPABILITY_STATUS.md`).
- **Known limitations**: `release/XERO-Desktop-Suite.zip` is an unsigned portable archive (not a code-signed native OS installer); cloud Gemini features require server-side `GEMINI_API_KEY`.
- **Available visual assets**: `public/icons/icon.svg`, `public/icons/pwa-512x512.png`.
- **Public presentation appropriate?**: **Yes** (Flagship Case Study & Interactive Preview).

### 2. CyberNotes
- **Alternative names / versions**: `CyberNotes v2.1.0`
- **Category**: Desktop · Developer Tools
- **Classification**: `Released`
- **Problem addressed**: Standard desktop sticky notes lack hardware-accelerated smoothness on high-refresh displays, structured tag/link parsing, freehand sketching, and reliable local crash-safe storage.
- **Actual functionality**: Frameless cyberpunk neon sticky notes for Windows with native 144Hz+ compositor move and 8-edge resize hooks (`startSystemMove`), gliding neon caret, rich text, live URL & `#tag` highlighting, freehand ink canvas, soft-delete note restoration, themes, and 1-click `Setup.bat` shortcut installer.
- **Technology stack**: Python, PyQt6, SQLite (WAL persistence), Windows x64 executable packaging (`CyberNotes.exe`).
- **Architecture**: Single-file/modular PyQt6 desktop application (`cyber_notes.py`) backing frameless translucent note windows onto a local SQLite WAL database.
- **My contribution**: Sole author (`Kandula Paul Saketh Maurya`) of UI rendering, compositor hooks, ink layer, SQLite persistence, themes, and Windows release packaging.
- **Repository link**: https://github.com/MauryaKandula/cyber-notes
- **Live demo / release**: https://github.com/MauryaKandula/cyber-notes/releases/tag/v2.1.0 (`CyberNotes-v2.1.0-Windows-Setup.zip`, `CyberNotes.exe`)
- **Testing evidence**: Published `v2.1.0` release binaries and installer workflow verified on Windows x64.
- **Measured results**: Hardware-accelerated PyQt6 compositor rendering documented for 144Hz+ Windows displays.
- **Known limitations**: Windows-targeted utility; single-user local SQLite store with no cloud synchronization.
- **Available visual assets**: `assets/cybernotes.svg`, `assets/cybernotes_512.png`, `assets/cybernotes_256.png`.
- **Public presentation appropriate?**: **Yes** (Flagship Case Study & Interactive Preview).

### 3. ToolForge
- **Alternative names / versions**: `Web-dev/ToolForge`
- **Category**: Full-Stack · Developer Tools · Automation
- **Classification**: `Development Preview`
- **Problem addressed**: Consolidates fragmented early-career developer workflows—codebase onboarding, DSA practice, job-tailored resume editing, portfolio exporting, and freelance proposal/invoice drafting—into one unified local-first platform.
- **Actual functionality**: Five first-party React workflows (`RepoLens`, `InterviewLab`, `PlacementForge`, `PortfolioDeploy`, `FreelanceOS`) backed by an Express 4 REST API and Node.js 24 built-in `node:sqlite`, plus server-side Razorpay order/signature/webhook verification scaffolding.
- **Technology stack**: React 19, TypeScript, Vite 8, Tailwind CSS 4, Express 4 (port 3005), Node.js 24 (`node:sqlite`), Vitest.
- **Architecture**: Monorepo under `ToolForge/src/` split into `client/` (Vite SPA pages), `server/` (Express API + SQLite persistence + Razorpay signature verification), `shared/`, and `tests/`.
- **My contribution**: Built the React client modules, Express API routes, SQLite schema, and per-tool Vitest test suites.
- **Repository link**: https://github.com/MauryaKandula/Web-dev/tree/main/ToolForge
- **Live demo / release**: Local development preview only (`npm run dev` + `npm run dev:client`).
- **Testing evidence**: Dedicated Vitest suites (`repolens.test.ts`, `interviewlab.test.ts`, `placementforge.test.ts`, `portfoliodeploy.test.ts`, `freelanceos.test.ts`).
- **Measured results**: All five modules compile and have dedicated unit/workflow test suites; Razorpay merchant checkout remains untested without merchant credentials.
- **Known limitations**: Explicitly a development preview—live payments, storefront listings, recurring memberships, and creator payouts are NOT active; `RepoLens` parses local manifests/samples rather than fetching remote GitHub URLs.
- **Available visual assets**: Interactive architectural UI modules derived from `ToolForge/FEATURED_TOOLS.md`.
- **Public presentation appropriate?**: **Yes** (Flagship Case Study & Interactive Preview, clearly labeled `Development Preview`).

### 4. DeepGuard
- **Alternative names / versions**: `deepguard-ai`
- **Category**: Computer Vision · Artificial Intelligence · Machine Learning · Research
- **Classification**: `Experimental Research`
- **Problem addressed**: Explores local, inspectable face-manipulation screening for still images, sampled video clips, and camera feeds using explainable Grad-CAM overlays rather than opaque black-box scores.
- **Actual functionality**: Extracts faces via OpenCV YuNet (`face_detection_yunet_2023mar.onnx`), scores crops with a Keras `EfficientNetB0` binary classifier, serves a dark Flask-SocketIO (Eventlet) dashboard with Grad-CAM heatmaps on photos and timestamped review lists on sampled video.
- **Technology stack**: Python 3.12, TensorFlow / Keras (`EfficientNetB0`), OpenCV YuNet, Grad-CAM, Flask-SocketIO (Eventlet), SQLite, pytest.
- **Architecture**: Modular Python package (`deepguard/vision.py`, `deepguard/media.py`, `deepguard/scoring.py`, `deepguard/storage.py`) + Flask-SocketIO `app.py` + `scripts/inspect_dataset.py`, `smoke_model.py`, `check_live.py`.
- **My contribution**: Implemented YuNet + EfficientNetB0 pipeline, Grad-CAM visualization, Flask-SocketIO server, audit scripts, and build/test verification.
- **Repository link**: https://github.com/MauryaKandula/deepguard-ai
- **Live demo / release**: Local loopback dashboard (`http://127.0.0.1:5001/`).
- **Testing evidence**: 21 `pytest` checks pass; live photo & sampled video smoke checks (`check_live.py`, 6 video samples); `docs/report.md` and `STATUS.md` published.
- **Measured results**: Pilot trained on 256 balanced portraits (Kaggle *140k Real and Fake Faces v2*, 128/class), 50 validation and 50 test images achieved **72% raw portrait accuracy** and **70% accuracy on YuNet-detected face crops**.
- **Known limitations**: Small experimental pilot (`n=50` test); trained weights excluded from Git; cannot verify real-world social-media provenance, modern diffusion face swaps, or identity/liveness.
- **Available visual assets**: `docs/diagrams/application.svg`, `docs/diagrams/training.svg`, `docs/diagrams/learning-curves.png`.
- **Public presentation appropriate?**: **Yes** (Flagship Case Study & Pipeline Preview with explicit pilot scope).

### 5. RYFT.io
- **Alternative names / versions**: `RYFT.io — Pocket Fleet` (deduplicates *Pocket Fleet Neon Revamp* web/Colyseus iteration)
- **Category**: Game Development · Full-Stack · Android and Mobile
- **Classification**: `Working Prototype`
- **Problem addressed**: Delivers low-latency, server-authoritative multiplayer 2D cyberpunk space combat across desktop browsers and mobile shells without pre-recorded audio/sprite bloat.
- **Actual functionality**: Three playable factions (`Vanguard Synapse`, `Nexus Protocol`, `Xeno-Helix`), Mothership hangar loadout customization (cannons & homing missiles), real-time Colyseus room synchronization (`FleetIoRoom.ts`, `FleetRoomState.ts`), sector leaderboards, procedural vector ship rendering (`PocketFleetArt.tsx`), synthesized Web Audio (`soundEngine.ts`), and Capacitor mobile bridge.
- **Technology stack**: React, TypeScript, Node.js, Express, Colyseus WebSockets, Capacitor, Web Audio API, Vite, Docker.
- **Architecture**: React/Canvas frontend (`src/game/realtimeArena.ts`, `src/network/colyseusClient.ts`) coupled via WebSockets to authoritative Colyseus server rooms (`server.ts`, `src/server/`).
- **My contribution**: Game loop, faction/loadout system, Colyseus room state, procedural art/sound synthesis, and Capacitor packaging config.
- **Repository link**: https://github.com/MauryaKandula/Ryft.io
- **Live demo / release**: Local Node/Colyseus server (`npm run dev` on port 3000) + Docker config.
- **Testing evidence**: `tests/multiplayer.test.ts` included in repository.
- **Measured results**: Authoritative multiplayer room state, hangar progression, and WebSocket message flow documented in repo.
- **Known limitations**: Static-only hosting cannot run multiplayer rooms; requires Node.js/Colyseus server process.
- **Available visual assets**: `https://raw.githubusercontent.com/MauryaKandula/MauryaKandula/main/assets/ryft-io-preview.png`, `public/assets/blackwall_blue.png`, `public/assets/blackwall_red.png`.
- **Public presentation appropriate?**: **Yes** (Flagship Case Study & Procedural Canvas Preview).

### 6. Angel X
- **Alternative names / versions**: `Angel X v1.0.0`
- **Category**: Artificial Intelligence · Desktop
- **Classification**: `Released`
- **Problem addressed**: Provides low-overhead personal desktop AI productivity, accessibility overlays, and consent-based live audio transcription in a compact floating HUD without heavy background blur distortion.
- **Actual functionality**: 75px compact top-screen Electron HUD bar with configurable opacity, multi-provider BYOK model routing, local `whisper.cpp` GPU/CPU speech-to-text sidecar (`prepare-whisper-runtime.js`, `AudioWorklet` / `pcm-processor.js`), and keyboard shortcuts.
- **Technology stack**: JavaScript, Electron, Node.js, `whisper.cpp` runtime sidecar, Web Audio `AudioWorklet`, GitHub Actions CI/Release.
- **Architecture**: Electron `main.js` / `preload.js` IPC bridge orchestrating transparent `BrowserWindow` overlay, `src/` context/routing modules, and `whisper.cpp` child runtime.
- **My contribution**: Electron architecture, audio capture pipeline, whisper.cpp build/verification scripts, UI renderer, and cross-platform CI release workflow.
- **Repository link**: https://github.com/MauryaKandula/angel-x
- **Live demo / release**: https://github.com/MauryaKandula/angel-x/releases/tag/v1.0.0 (`Angel-X-Setup-v1.0.0.exe`, `Angel-X-v1.0.0-win-x64-portable.zip`, Linux AppImages)
- **Testing evidence**: CI workflow (`.github/workflows/ci.yml`) and 562-test badge documented in repository.
- **Measured results**: Official `v1.0.0` Windows and Linux release artifacts published.
- **Known limitations**: Public portfolio presentation highlights legitimate personal productivity, accessibility HUD, and consent-based transcription only; BYOK model routing requires user-supplied API keys or local model endpoint.
- **Available visual assets**: `build-resources/icon.png`, `docs/overlay.png`, `docs/tutorial.png`.
- **Public presentation appropriate?**: **Yes** (Case Study framed strictly around legitimate desktop AI productivity, accessibility, and Electron/audio IPC engineering).

### 7. Drive Safe AI
- **Alternative names / versions**: `drive-safe-ai`
- **Category**: Computer Vision · Artificial Intelligence · Research
- **Classification**: `Experimental Research` (`Academic Project` — Andhra University B.Tech CSE internship)
- **Problem addressed**: Demonstrates real-time local driver drowsiness and head-pose monitoring (eye closure, yawning, head yaw) with deterministic calibration and trip rubrics.
- **Actual functionality**: Tracks facial geometry via MediaPipe Face Landmarker (`driver/geometry.py` — EAR, MAR, head yaw) using 3-second forward-pose calibration, temporal episode logic (`driver/temporal.py`), escalating alerts, and Flask trip history (`SQLite`), plus gated YOLOv8s dataset-preparation scripts (`prepare_data.py`, `audit_data.py`).
- **Technology stack**: Python 3.12, MediaPipe Face Landmarker, OpenCV, Flask, SQLite, Ultralytics YOLOv8s pipeline, pytest.
- **Architecture**: `driver/` package (`camera.py`, `geometry.py`, `inference.py`, `temporal.py`, `storage.py`) serving a loopback Flask UI on port 5002.
- **My contribution**: Landmark geometry thresholds, temporal alert state machine, calibration loop, dataset audit safeguards, and smoke benchmarks.
- **Repository link**: https://github.com/MauryaKandula/drive-safe-ai
- **Live demo / release**: Loopback local server (`http://127.0.0.1:5002`).
- **Testing evidence**: `pytest` unit tests for timing, geometry, and episode rules; `smoke_model.py` benchmark.
- **Measured results**: `smoke_model.py` measured 30 blank frames at **3.33 ms median** and **5.54 ms p95** inference latency (`STATUS.md`).
- **Known limitations**: MediaPipe landmark mode is functional out-of-the-box; YOLOv8s phone-detection mode is explicitly blocked/ungated without a reviewed 5-class Roboflow export (`review.json`); stationary educational lab only, NOT a certified road-safety device.
- **Available visual assets**: `docs/diagrams/workflow.svg`.
- **Public presentation appropriate?**: **Yes** (Case Study & Synthetic Landmark Preview with strict stationary disclaimer).

### 8. ChocoTreat
- **Alternative names / versions**: `Choco-Treats`
- **Category**: Full-Stack · Android and Mobile
- **Classification**: `Deployed`
- **Problem addressed**: Gives a small-batch artisan chocolate boutique an interactive mobile-first catalog and custom gift box configurator that converts directly into structured WhatsApp inquiries.
- **Actual functionality**: Real-time category filter (`Classic Milk`, `Coffee & Crunch`, `Roasted Nuts`, `Gift Boxes`, `Chocolate Lab`), search & sort, 6/12/24-piece Custom Gift Box Builder (flavor steppers, 4 foil wrappers, event date & message), serviceable pincode checker, `localStorage` inquiry bag, WhatsApp checkout formatter + Demo clipboard fallback.
- **Technology stack**: React, TypeScript, Tailwind CSS, Motion (`motion/react`), Vite, GitHub Actions Pages deployment.
- **Architecture**: Modular SPA (`src/components/home`, `custom/CustomBoxBuilder.tsx`, `cart/CartDrawer.tsx`, `bulk/BulkRetailView.tsx`) deployed statically to GitHub Pages.
- **My contribution**: Complete brand UI, custom box configurator, motion choreography (`prefers-reduced-motion` compliant), pincode validation, and WhatsApp order builder.
- **Repository link**: https://github.com/MauryaKandula/Choco-Treats
- **Live demo / release**: https://mauryakandula.github.io/Choco-Treats/
- **Testing evidence**: Automated GitHub Actions Pages build & deploy workflow (`deploy.yml`) passing.
- **Measured results**: Live production static deployment verified at GitHub Pages URL.
- **Known limitations**: Inquiry-based WhatsApp ordering workflow, not an integrated online card/UPI payment gateway.
- **Available visual assets**: `https://raw.githubusercontent.com/MauryaKandula/MauryaKandula/main/assets/choco-treats-logo.png`, `src/assets/images/hero_artisan_chocolates_1794181599740.jpg`, `gift_box_packaging_1794181601534.jpg`.
- **Public presentation appropriate?**: **Yes** (Case Study & Interactive Box Builder Preview).

### 9. DuplicateCleaner
- **Alternative names / versions**: `Duplicate File Cleaner`
- **Category**: Desktop · Automation · Developer Tools
- **Classification**: `Released`
- **Problem addressed**: Safely locates true byte-identical duplicate files across nested Windows directories without freezing the UI or falsely matching files by filename alone.
- **Actual functionality**: Two-stage scan (file-size pre-filtering followed by background-threaded SHA-256 content hashing), dark Tkinter GUI, duplicate grouping, recoverable-space preview, keep-one-per-group helper, and selective deletion.
- **Technology stack**: Python 3 standard library (`tkinter`, `hashlib`, `threading`, `os`) — zero third-party dependencies, MIT License.
- **Architecture**: Single-script threaded worker + Tkinter state table (`duplicate_cleaner.py`).
- **My contribution**: Sole author of size-prefiltered hashing engine, threaded UI updates, and deletion controls.
- **Repository link**: https://github.com/MauryaKandula/DuplicateCleaner
- **Live demo / release**: Direct Python script release (`python duplicate_cleaner.py`).
- **Testing evidence**: Documented feature set and MIT source release.
- **Known limitations**: Performs direct file deletion after confirmation (no internal recycle-bin undo journal).
- **Available visual assets**: Interactive hashing pipeline preview built in portfolio.
- **Public presentation appropriate?**: **Yes** (Case Study & SHA-256 Pipeline Preview).

### 10. Handwritten Digit Recognition
- **Alternative names / versions**: `aiml-internship-digit-recognition`
- **Category**: Machine Learning · Computer Vision · Research
- **Classification**: `Academic Project`
- **Problem addressed**: Evaluates generalization of five classical and neural classifiers on handwritten digits (0–9) under strict writer-separated train/test partitioning.
- **Actual functionality**: 5-fold stratified cross-validation model selection by Macro F1 across Calibrated RBF SVM, Random Forest, KNN, MLP Neural Network, and Logistic Regression on UCI Optical Digits (`3,823` train / `1,797` test), exporting confusion matrix, misclassified gallery, and Streamlit upload demo.
- **Technology stack**: Python 3.11+, scikit-learn, Streamlit, pandas, matplotlib, joblib.
- **Architecture**: Reproducible `train.py` -> `artifacts/digit_model.joblib` + `results/metrics.json` -> `predict.py` CLI & `app.py` Streamlit interface.
- **My contribution**: Full training/CV harness, leakage-free evaluation split handling, error gallery, and interactive Streamlit inference app.
- **Repository link**: https://github.com/MauryaKandula/aiml-internship-digit-recognition
- **Live demo / release**: Local Streamlit app (`streamlit run app.py`).
- **Testing evidence**: Reproducible `results/metrics.json`, `results/model_comparison.csv`, `results/confusion_matrix.csv`, `REPORT.md`.
- **Measured results**: 5-fold training CV Macro F1: Calibrated RBF SVM `0.9852 ± 0.0038`, Random Forest `0.9817 ± 0.0051`, KNN `0.9762 ± 0.0069`, MLP `0.9749 ± 0.0053`, Logistic Regression `0.9715 ± 0.0063`. Untouched official writer-separated test set (selected RBF SVM): **Accuracy `97.11%`**, **Balanced Accuracy `97.09%`**, **Macro F1 `97.10%`**, **Log Loss `0.3183`** (`support = 1,797`).
- **Known limitations**: Trained on 8×8 downsampled UCI features; uploaded images require clean centering and high contrast.
- **Available visual assets**: `results/confusion_matrix.png`, `results/model_comparison.png`.
- **Public presentation appropriate?**: **Yes** (Case Study & Interactive Benchmark Plot).

### 11. Wholesale Customer Segmentation
- **Alternative names / versions**: `aiml-internship-customer-segmentation`
- **Category**: Machine Learning · Research
- **Classification**: `Academic Project`
- **Problem addressed**: Explores interpretable customer spending archetypes in skewed B2B wholesale expenditure data while measuring seed stability honestly.
- **Actual functionality**: Applies `log1p` + `StandardScaler` on 6 UCI annual spend features (`n = 440`, excluding `Channel`/`Region` from fit), compares K-Means vs. Gaussian Mixture Models from `k = 2..8` (14 configurations), measures 5-seed ARI stability, projects 2D PCA maps, and serves an interactive Streamlit profiler.
- **Technology stack**: Python 3.11+, scikit-learn, Streamlit, PCA, pandas.
- **Architecture**: `train.py` -> `results/metrics.json` & `cluster_model_selection.csv` -> `predict.py` & `app.py` Streamlit dashboard.
- **My contribution**: Implemented preprocessing, multi-metric `k = 2..8` sweep, seed-stability ARI evaluation, PCA projection, and analytical disclaimers.
- **Repository link**: https://github.com/MauryaKandula/aiml-internship-customer-segmentation
- **Live demo / release**: Local Streamlit app (`streamlit run app.py`).
- **Testing evidence**: Verified `results/metrics.json`, `results/cluster_model_selection.csv`, `REPORT.md`.
- **Measured results**: Best setting across 14 runs: **K-Means (`k = 2`)** Silhouette **`0.2903`**, Davies-Bouldin `1.3515`, Calinski-Harabasz `189.05`, Stability ARI `1.0000` (GMM `k = 2`: Silhouette `0.2656`, Davies-Bouldin `1.3908`, ARI `1.0000`).
- **Known limitations**: Modest cluster separation (`0.2903` silhouette) on a small historical sample (`n = 440`); presented as exploratory analysis, not proof of commercial ROI.
- **Available visual assets**: `results/segment_map.png`, `results/model_comparison.png`.
- **Public presentation appropriate?**: **Yes** (Case Study & Interactive Clustering Explorer).

### 12. MindMate
- **Alternative names / versions**: `MindMate Web` & `MindMate Mobile` (`app-debug.apk` in same repo, deduplicated)
- **Category**: Artificial Intelligence · Android and Mobile
- **Classification**: `Working Prototype` (Web wrapper) / `Archived` (early `app-debug.apk`)
- **Problem addressed**: Provides a distraction-free conversational entry point to a hosted wellness Q&A assistant across browser and early Android debug packaging.
- **Actual functionality**: Clean static HTML/CSS wrapper embedding a hosted Chatbase chatbot widget (`index.html`), alongside an archived early Android debug APK (`app-debug.apk`).
- **Technology stack**: HTML5, CSS3, embedded Chatbase widget, Android debug APK artifact.
- **Architecture**: Client-side static page (`index.html`) delegating inference to Chatbase's hosted service.
- **My contribution**: Designed the minimal distraction-free page shell and mobile wrapper.
- **Repository link**: https://github.com/MauryaKandula/MindMate
- **Live demo / release**: Local `index.html` + `app-debug.apk` in repo.
- **Testing evidence**: Manual browser verification; explicit medical/privacy boundaries documented in `README.md`.
- **Measured results**: N/A (hosted third-party wrapper).
- **Known limitations**: Does not train or own the underlying Chatbase LLM; explicitly non-clinical (not therapy, diagnosis, or crisis support).
- **Available visual assets**: None beyond minimalist web layout.
- **Public presentation appropriate?**: **Yes** (Archive entry with transparent third-party attribution).

### 13. Developer Profile & Hunter System
- **Alternative names / versions**: `MauryaKandula` (GitHub Profile)
- **Category**: Developer Tools
- **Classification**: `Deployed`
- **Problem addressed**: Turns a static GitHub profile into a structured mission board indexing releases, stack loadouts, and interactive visual marks.
- **Actual functionality**: Custom vector `system-panel.svg`, animated profile banners/marks, and categorized project mission board linking live demos and Windows releases.
- **Technology stack**: Markdown, HTML tables, custom SVG (`system-panel.svg`), animated visual assets.
- **Architecture**: Static GitHub profile repository (`MauryaKandula/README.md` + `assets/`).
- **My contribution**: Authored visual assets, SVG system card, and curated mission documentation.
- **Repository link**: https://github.com/MauryaKandula/MauryaKandula
- **Live demo / release**: https://github.com/MauryaKandula
- **Testing evidence**: Live public GitHub profile rendering.
- **Measured results**: N/A.
- **Known limitations**: Profile presentation index rather than a standalone software runtime.
- **Available visual assets**: `assets/system-panel.svg`, `assets/profile-mark.png`.
- **Public presentation appropriate?**: **Yes** (Archive entry).

### 14. AI Operating System (Architectural Concept)
- **Alternative names / versions**: Ambient AI Workspace Layer
- **Category**: Artificial Intelligence · Concepts
- **Classification**: `Concept`
- **Problem addressed**: Explores how voice-first Dynamic Island interfaces (XERO), local/cloud LLM routing, and sandboxed desktop tool execution could unify into an ambient workspace overlay.
- **Actual functionality**: Conceptual systems architecture connecting existing components (`XERO` Dynamic Island + local LLM gateway + deterministic tool dispatch). **No standalone OS kernel or shipped product exists.**
- **Technology stack**: Conceptual systems design (referencing React/Electron IPC, Ollama/Gemini routing, audio pipelines).
- **Architecture**: Exploratory multi-layer spec only.
- **My contribution**: Systems concept and interface exploration.
- **Repository link**: None (Concept — documented alongside `Xero`).
- **Live demo / release**: None.
- **Testing evidence**: None (Concept).
- **Measured results**: None.
- **Known limitations**: Strictly an architectural concept—no working operating system implementation exists.
- **Available visual assets**: Represented conceptually inside Portfolio Archive.
- **Public presentation appropriate?**: **Yes** (Under `Concepts` filter, strictly labeled `Concept`).

---

## B. Local Workspaces — Private / Unpublished (`Private — Not for Publication`)

> Audited locally; **excluded from public portfolio pages and public GitHub links** per strict privacy/IP boundary until separately approved and published by the owner.

| Project / Workspace | Local Nature | Technology Stack | Status / Classification | Public Presentation? |
|---|---|---|---|---|
| **Grid Riggers: Overclock** | Godot 4.7.2 + Nakama TypeScript space combat workspace (`com.xenova.gridriggers`) | Godot 4.7.2, GDScript, TypeScript, Nakama, Docker/Postgres | `Private — Not for Publication` (related public web game is `RYFT.io`) | **No** |
| **Solo Leveling MK (v1.0–v1.2.0)** | Self-contained Node 22 personal tracker & Tailscale Android sync | Node.js 22, PowerShell/Batch installers, local server | `Private — Not for Publication` | **No** |
| **SILK / NEEDLE (SILK Neon V8)** | Windhawk C++ mouse trail mod fork & custom `.cur` pointers | C++ (Windhawk mod), `.cur` cursor assets | `Private — Not for Publication` | **No** |
| **XenoVa Studio** | Local multi-agent Python short-video rendering automation | Python, Ollama, Faster-Whisper, Edge-TTS, FFmpeg NVENC | `Private — Not for Publication` | **No** |
| **Titan Drive Optimizer & PC/Game Scripts** | Windows storage junk/TRIM cleaner & local system tuning utilities | PowerShell, C#, Python, Batch | `Private — Not for Publication` | **No** |
| **Cyber-Remote (Open WiFi Mouse Server)** | Local UDP/GDI remote desktop & phone touchpad server | Python, Win32 input, UDP sockets, HTML/JS | `Private — Not for Publication` | **No** |
| **Free AI Clipper** | Local stream/video vertical clip extraction workflow | Python, local captioning/clipping pipeline | `Private — Not for Publication` | **No** |
| **Infinite Empire & Anime Clash Arena** | Local Vite/Canvas incremental & 2D fighting game prototypes | React 19, TypeScript, HTML5 Canvas, Web Audio API | `Private — Not for Publication` | **No** |

---

## C. Unlocated Historical Project Names (`Verification Required`)

> Mentioned in Phase 2 brief; no matching source repositories or standalone project artifacts were found in authorized GitHub (`MauryaKandula`) or audited workspace directories. Kept out of public claims until verified.

| Name | Expected Domain | Classification | Public Presentation? |
|---|---|---|---|
| **FORTIV** | Employee verification application | `Verification Required` | **No** |
| **DISHA** | Accessibility assistant | `Verification Required` | **No** |
| **Farm-Fresh** | E-commerce prototype | `Verification Required` | **No** |
| **Original Personal Portfolio** | Earlier personal portfolio iteration | `Verification Required` | **No** |
| **Project Aura** | Earlier exploratory prototype | `Verification Required` | **No** |
