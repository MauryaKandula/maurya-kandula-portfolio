export const SKILL_CATEGORIES = [
  "Programming Languages",
  "Frontend Development",
  "Backend Development",
  "Full-Stack Engineering",
  "Artificial Intelligence",
  "Machine Learning",
  "Computer Vision",
  "Desktop Application Development",
  "Mobile Development",
  "Databases",
  "Creative Graphics & WebGL",
  "Data Analytics",
  "Software Testing",
  "Developer Tools",
  "Computer Science Fundamentals",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export interface SkillNode {
  id: string;
  name: string;
  category: SkillCategory;
  maturity: "demonstrated" | "learning";
  howUsed: string;
  projects: { name: string; href: string }[];
  related: string[];
}

export const skillNetwork: SkillNode[] = [
  // 1. Programming Languages
  {
    id: "typescript",
    name: "TypeScript",
    category: "Programming Languages",
    maturity: "demonstrated",
    howUsed: "Strict typed architectures across React frontends, Express APIs, Colyseus game rooms, and WebGL engines.",
    projects: [
      { name: "XERO", href: "/work/xero" },
      { name: "ToolForge", href: "/work/toolforge" },
      { name: "RYFT.io", href: "/work/ryft-io" },
      { name: "ChocoTreat", href: "/work/chocotreat" },
    ],
    related: ["react", "nodejs", "colyseus", "threejs"],
  },
  {
    id: "python",
    name: "Python",
    category: "Programming Languages",
    maturity: "demonstrated",
    howUsed: "Desktop GUIs (PyQt6, Tkinter), Flask/Socket.IO backends, multithreaded hashing, computer vision, and scikit-learn benchmarks.",
    projects: [
      { name: "CyberNotes v2.1.0", href: "/work/cyber-notes" },
      { name: "DeepGuard", href: "/work/deepguard" },
      { name: "Drive Safe AI", href: "/work/drive-safe-ai" },
      { name: "DuplicateCleaner", href: "/work/duplicate-cleaner" },
      { name: "Digit Recognition", href: "/work/digit-recognition" },
    ],
    related: ["pyqt6", "tensorflow", "scikit-learn", "opencv"],
  },
  {
    id: "javascript",
    name: "JavaScript (ES2022+)",
    category: "Programming Languages",
    maturity: "demonstrated",
    howUsed: "Electron main/preload IPC orchestration, AudioWorklet PCM processors, and browser tooling.",
    projects: [
      { name: "Angel X v1.0.0", href: "/work/angel-x" },
      { name: "XERO", href: "/work/xero" },
    ],
    related: ["electron", "nodejs", "audioworklet"],
  },
  {
    id: "sql",
    name: "SQL",
    category: "Programming Languages",
    maturity: "demonstrated",
    howUsed: "Schema design, WAL transactions, and local query persistence across desktop and full-stack apps.",
    projects: [
      { name: "CyberNotes v2.1.0", href: "/work/cyber-notes" },
      { name: "ToolForge", href: "/work/toolforge" },
      { name: "DeepGuard", href: "/work/deepguard" },
    ],
    related: ["sqlite", "express"],
  },
  {
    id: "glsl",
    name: "GLSL Shaders",
    category: "Programming Languages",
    maturity: "demonstrated",
    howUsed: "Custom vertex/fragment shaders for 2D Navier-Stokes advection, vorticity, Jacobi pressure solve, and procedural chrome.",
    projects: [{ name: "MAURYA / ZERO (This Portfolio)", href: "/lab#fluid" }],
    related: ["threejs", "webgl-fbo"],
  },
  {
    id: "rust",
    name: "Rust (Systems & Tauri)",
    category: "Programming Languages",
    maturity: "learning",
    howUsed: "Currently exploring memory-safe systems programming and lightweight native desktop packaging alternatives to Electron.",
    projects: [{ name: "Engineering Focus", href: "/#about" }],
    related: ["electron", "pyqt6", "os-ipc"],
  },

  // 2. Frontend Development
  {
    id: "react",
    name: "React 19 & Next.js 16",
    category: "Frontend Development",
    maturity: "demonstrated",
    howUsed: "Component architectures, static/SSG routing, useSyncExternalStore state bridges, and accessible UI systems.",
    projects: [
      { name: "ToolForge", href: "/work/toolforge" },
      { name: "XERO", href: "/work/xero" },
      { name: "ChocoTreat", href: "/work/chocotreat" },
      { name: "RYFT.io", href: "/work/ryft-io" },
    ],
    related: ["typescript", "tailwind", "gsap"],
  },
  {
    id: "tailwind",
    name: "Tailwind CSS & Modern CSS",
    category: "Frontend Development",
    maturity: "demonstrated",
    howUsed: "Responsive grids, fluid typography clamps, liquid-glass surfaces, and print/ATS layouts.",
    projects: [
      { name: "ChocoTreat", href: "/work/chocotreat" },
      { name: "ToolForge", href: "/work/toolforge" },
    ],
    related: ["react", "vite"],
  },

  // 3. Backend Development
  {
    id: "nodejs",
    name: "Node.js 24 & Express 4",
    category: "Backend Development",
    maturity: "demonstrated",
    howUsed: "REST APIs, server-side Gemini/Ollama proxying, JWT/HMAC signature verification, and built-in node:sqlite.",
    projects: [
      { name: "ToolForge", href: "/work/toolforge" },
      { name: "XERO", href: "/work/xero" },
      { name: "RYFT.io", href: "/work/ryft-io" },
    ],
    related: ["typescript", "sqlite", "colyseus"],
  },
  {
    id: "flask",
    name: "Flask & Flask-SocketIO",
    category: "Backend Development",
    maturity: "demonstrated",
    howUsed: "Loopback computer vision dashboards streaming live frame scoring, Grad-CAM images, and trip alerts.",
    projects: [
      { name: "DeepGuard", href: "/work/deepguard" },
      { name: "Drive Safe AI", href: "/work/drive-safe-ai" },
    ],
    related: ["python", "opencv", "sqlite"],
  },

  // 4. Full-Stack Engineering
  {
    id: "colyseus",
    name: "Colyseus & WebSockets",
    category: "Full-Stack Engineering",
    maturity: "demonstrated",
    howUsed: "Server-authoritative multiplayer game rooms (FleetIoRoom) with delta state patching and client synchronization.",
    projects: [{ name: "RYFT.io", href: "/work/ryft-io" }],
    related: ["nodejs", "typescript", "dsa"],
  },
  {
    id: "pwa-sync",
    name: "PWA & BroadcastChannel Sync",
    category: "Full-Stack Engineering",
    maturity: "demonstrated",
    howUsed: "Multi-window state synchronization between XERO Dynamic Island and XERO Studio with NetworkOnly API caching.",
    projects: [{ name: "XERO", href: "/work/xero" }],
    related: ["react", "nodejs", "audioworklet"],
  },

  // 5. Artificial Intelligence
  {
    id: "llm-routing",
    name: "Gemini Live & Ollama / LM Studio",
    category: "Artificial Intelligence",
    maturity: "demonstrated",
    howUsed: "4-mode routing across Offline Core, local LLMs, and server-side Gemini SSE / full-duplex voice with barge-in flush.",
    projects: [
      { name: "XERO", href: "/work/xero" },
      { name: "Angel X v1.0.0", href: "/work/angel-x" },
    ],
    related: ["audioworklet", "whisper", "nodejs"],
  },
  {
    id: "whisper",
    name: "whisper.cpp Local STT",
    category: "Artificial Intelligence",
    maturity: "demonstrated",
    howUsed: "Bundled local speech-to-text sidecar verified at package time for consent-based desktop transcription.",
    projects: [{ name: "Angel X v1.0.0", href: "/work/angel-x" }],
    related: ["electron", "audioworklet", "llm-routing"],
  },
  {
    id: "audioworklet",
    name: "Web Audio & AudioWorklet PCM",
    category: "Artificial Intelligence",
    maturity: "demonstrated",
    howUsed: "Off-main-thread 16kHz PCM voice capture and procedural Web Audio synthesis.",
    projects: [
      { name: "XERO", href: "/work/xero" },
      { name: "Angel X v1.0.0", href: "/work/angel-x" },
      { name: "RYFT.io", href: "/work/ryft-io" },
    ],
    related: ["llm-routing", "whisper", "javascript"],
  },

  // 6. Machine Learning
  {
    id: "scikit-learn",
    name: "scikit-learn & Stratified CV",
    category: "Machine Learning",
    maturity: "demonstrated",
    howUsed: "Leakage-free 5-fold cross-validation across 5 classifier families (97.11% test accuracy on UCI digits) and K-Means/GMM sweeps.",
    projects: [
      { name: "Handwritten Digit Recognition", href: "/work/digit-recognition" },
      { name: "Wholesale Customer Segmentation", href: "/work/customer-segmentation" },
    ],
    related: ["python", "pandas", "tensorflow"],
  },
  {
    id: "tensorflow",
    name: "TensorFlow / Keras (EfficientNetB0)",
    category: "Machine Learning",
    maturity: "demonstrated",
    howUsed: "Transfer-learning binary face classifier paired with Grad-CAM visual attribution in an experimental 256-portrait pilot.",
    projects: [{ name: "DeepGuard", href: "/work/deepguard" }],
    related: ["opencv", "python", "scikit-learn"],
  },
  {
    id: "pytorch-serving",
    name: "PyTorch & ONNX Edge Optimization",
    category: "Machine Learning",
    maturity: "learning",
    howUsed: "Deepening knowledge in quantized ONNX Runtime inference and model latency profiling for edge vision/audio workloads.",
    projects: [{ name: "DeepGuard", href: "/work/deepguard" }, { name: "Drive Safe AI", href: "/work/drive-safe-ai" }],
    related: ["tensorflow", "opencv"],
  },

  // 7. Computer Vision
  {
    id: "opencv",
    name: "OpenCV YuNet & Grad-CAM",
    category: "Computer Vision",
    maturity: "demonstrated",
    howUsed: "Integrity-checked YuNet ONNX face localization feeding EfficientNetB0 crops and spatial Grad-CAM heatmaps.",
    projects: [
      { name: "DeepGuard", href: "/work/deepguard" },
      { name: "Drive Safe AI", href: "/work/drive-safe-ai" },
    ],
    related: ["tensorflow", "mediapipe", "flask"],
  },
  {
    id: "mediapipe",
    name: "MediaPipe Face Landmarker",
    category: "Computer Vision",
    maturity: "demonstrated",
    howUsed: "478-point facial mesh extraction computing calibrated EAR, MAR, and head-yaw episodes at 3.33 ms median smoke latency.",
    projects: [{ name: "Drive Safe AI", href: "/work/drive-safe-ai" }],
    related: ["opencv", "flask", "python"],
  },

  // 8. Desktop Application Development
  {
    id: "pyqt6",
    name: "PyQt6 & Windows Compositor",
    category: "Desktop Application Development",
    maturity: "demonstrated",
    howUsed: "Frameless GPU-composited sticky notes with native startSystemMove / 8-edge resize hooks and x64 EXE packaging.",
    projects: [{ name: "CyberNotes v2.1.0", href: "/work/cyber-notes" }],
    related: ["python", "sqlite", "os-ipc"],
  },
  {
    id: "electron",
    name: "Electron & Native Packaging",
    category: "Desktop Application Development",
    maturity: "demonstrated",
    howUsed: "75px compact transparent HUD with preload IPC bridge, Windows x64 installer, and Linux AppImage CI releases.",
    projects: [{ name: "Angel X v1.0.0", href: "/work/angel-x" }],
    related: ["javascript", "whisper", "os-ipc"],
  },
  {
    id: "tkinter-threads",
    name: "Tkinter & Threaded File I/O",
    category: "Desktop Application Development",
    maturity: "demonstrated",
    howUsed: "Zero-dependency Windows GUI keeping scans responsive via background threads and byte-size pre-filtering.",
    projects: [{ name: "DuplicateCleaner", href: "/work/duplicate-cleaner" }],
    related: ["python", "dsa"],
  },

  // 9. Mobile Development
  {
    id: "capacitor",
    name: "Capacitor & Mobile-First Web",
    category: "Mobile Development",
    maturity: "demonstrated",
    howUsed: "Mobile bridge & packaging config for RYFT.io plus touch-first responsive commerce UX in ChocoTreat.",
    projects: [
      { name: "RYFT.io", href: "/work/ryft-io" },
      { name: "ChocoTreat", href: "/work/chocotreat" },
      { name: "MindMate", href: "/projects" },
    ],
    related: ["react", "typescript", "pwa-sync"],
  },

  // 10. Databases
  {
    id: "sqlite",
    name: "SQLite (WAL & node:sqlite)",
    category: "Databases",
    maturity: "demonstrated",
    howUsed: "Crash-safe Write-Ahead Logging in CyberNotes, zero-daemon Node 24 node:sqlite in ToolForge, and local history in vision labs.",
    projects: [
      { name: "CyberNotes v2.1.0", href: "/work/cyber-notes" },
      { name: "ToolForge", href: "/work/toolforge" },
      { name: "DeepGuard", href: "/work/deepguard" },
      { name: "Drive Safe AI", href: "/work/drive-safe-ai" },
    ],
    related: ["sql", "nodejs", "pyqt6"],
  },
  {
    id: "postgres",
    name: "PostgreSQL & Distributed Queues",
    category: "Databases",
    maturity: "learning",
    howUsed: "Studying relational indexing, connection pooling, and transactional job queues for larger multi-tenant backends.",
    projects: [{ name: "Engineering Focus", href: "/#about" }],
    related: ["sql", "nodejs"],
  },

  // 11. Creative Graphics & WebGL
  {
    id: "threejs",
    name: "Three.js & React Three Fiber",
    category: "Creative Graphics & WebGL",
    maturity: "demonstrated",
    howUsed: "Manual frameloop='never' integration driven by gsap.ticker, procedural 3D MK geometry, and DPR/tier adaptation.",
    projects: [{ name: "MAURYA / ZERO (This Portfolio)", href: "/lab#fluid" }],
    related: ["glsl", "webgl-fbo", "gsap"],
  },
  {
    id: "webgl-fbo",
    name: "GPU Ping-Pong FBO Fluid Solver",
    category: "Creative Graphics & WebGL",
    maturity: "demonstrated",
    howUsed: "Half-float offscreen render targets running advection, vorticity confinement, divergence, and Jacobi pressure projection.",
    projects: [{ name: "MAURYA / ZERO (This Portfolio)", href: "/lab#fluid" }],
    related: ["glsl", "threejs"],
  },
  {
    id: "gsap",
    name: "GSAP & ScrollTrigger",
    category: "Creative Graphics & WebGL",
    maturity: "demonstrated",
    howUsed: "Unified animation clock, scroll-linked 3D rotation choreography, and damped camera/typography reveals.",
    projects: [{ name: "MAURYA / ZERO (This Portfolio)", href: "/lab" }],
    related: ["threejs", "react"],
  },

  // 12. Data Analytics
  {
    id: "pandas",
    name: "pandas, PCA & Streamlit Analytics",
    category: "Data Analytics",
    maturity: "demonstrated",
    howUsed: "Log-scaled feature pipelines, 5-seed ARI cluster stability tables, PCA projections, and interactive Streamlit dashboards.",
    projects: [
      { name: "Wholesale Customer Segmentation", href: "/work/customer-segmentation" },
      { name: "Handwritten Digit Recognition", href: "/work/digit-recognition" },
    ],
    related: ["scikit-learn", "python"],
  },

  // 13. Software Testing
  {
    id: "testing",
    name: "Playwright, Vitest & pytest",
    category: "Software Testing",
    maturity: "demonstrated",
    howUsed: "21 pytest checks in DeepGuard, 5 per-module Vitest suites in ToolForge, Node tsx tests in XERO, and multi-route Playwright E2E.",
    projects: [
      { name: "DeepGuard", href: "/work/deepguard" },
      { name: "ToolForge", href: "/work/toolforge" },
      { name: "XERO", href: "/work/xero" },
      { name: "Drive Safe AI", href: "/work/drive-safe-ai" },
    ],
    related: ["typescript", "python", "vite"],
  },

  // 14. Developer Tools
  {
    id: "vite",
    name: "Vite 8, Git & GitHub Actions CI",
    category: "Developer Tools",
    maturity: "demonstrated",
    howUsed: "Automated GitHub Pages deployments (ChocoTreat & Portfolio), Electron release workflows (Angel X), and Docker configs (RYFT.io).",
    projects: [
      { name: "ChocoTreat", href: "/work/chocotreat" },
      { name: "Angel X v1.0.0", href: "/work/angel-x" },
      { name: "RYFT.io", href: "/work/ryft-io" },
    ],
    related: ["testing", "react", "nodejs"],
  },

  // 15. Computer Science Fundamentals
  {
    id: "dsa",
    name: "Data Structures, Hashing & Concurrency",
    category: "Computer Science Fundamentals",
    maturity: "demonstrated",
    howUsed: "SHA-256 size-bucketing deduplication, worker-thread UI isolation, real-time state sync, and InterviewLab DSA modules.",
    projects: [
      { name: "DuplicateCleaner", href: "/work/duplicate-cleaner" },
      { name: "ToolForge (InterviewLab)", href: "/work/toolforge" },
      { name: "RYFT.io", href: "/work/ryft-io" },
    ],
    related: ["python", "typescript", "os-ipc"],
  },
  {
    id: "os-ipc",
    name: "OS Processes, IPC & Networking",
    category: "Computer Science Fundamentals",
    maturity: "demonstrated",
    howUsed: "Electron preload/sidecar IPC, Windows DWM compositor hooks, WebSocket framing, and loopback security boundaries.",
    projects: [
      { name: "Angel X v1.0.0", href: "/work/angel-x" },
      { name: "CyberNotes v2.1.0", href: "/work/cyber-notes" },
      { name: "XERO", href: "/work/xero" },
    ],
    related: ["electron", "pyqt6", "dsa"],
  },
];
