import { ARCHIVE_CATEGORIES, type GitHubRepoItem, type ProjectEntry, type SkillGroup } from "./types";

export { ARCHIVE_CATEGORIES };

export const identity = {
  name: "Maurya Kandula",
  fullName: "Kandula Paul Saketh Maurya",
  degree: "B.Tech Computer Science and Engineering",
  university: "Andhra University (AU Vizag)",
  educationPeriod: "2023–2027",
  location: "Visakhapatnam, India",
  roles: "Software Engineering · Full-Stack Development · Applied AI",
  tagline: ["ENGINEERING", "THE", "UNEXPECTED."],
  intro:
    "I’m Maurya Kandula, a computer science student at Andhra University. I build full-stack web apps, native Windows tools and real-time AI companions.",
  aboutPhilosophy:
    "Software should feel effortless on the surface because the underlying state, persistence, and failure paths were treated seriously. Across desktop applications in Python/PyQt6 and Electron, full-stack TypeScript systems, and applied ML pipelines, I favor measurable benchmarks, clean local-first fallbacks, and honest engineering boundaries over inflated claims.",
  academicProfile:
    "Currently pursuing a B.Tech in Computer Science and Engineering at Andhra University (2023–2027). Outside coursework and AIML internship benchmarks, I build full-stack applications, Windows utilities, and interactive prototypes through self-directed builds and hackathons.",
  careerInterests:
    "Seeking Software Engineering, Full-Stack Systems, Applied AI, and Creative/Graphics Engineering internships and entry-level roles where product craft, latency, and rigorous systems engineering matter.",
  email: "mauryakpsofficial@gmail.com",
  github: "https://github.com/MauryaKandula",
  resumePdf: "/resume.pdf",
  resumePage: "/resume",
};

export const coreStrengths = [
  {
    title: "Native Desktop & Systems Craft",
    detail:
      "Hardware-accelerated PyQt6 windows, Electron IPC + whisper.cpp sidecars, SQLite WAL crash-safe persistence, and zero-dependency multithreaded Python tools.",
    anchor: "/work/cyber-notes",
  },
  {
    title: "Full-Stack & Real-Time Architecture",
    detail:
      "React 19 + TypeScript interfaces connected to Express APIs, Node.js 24 node:sqlite, server-authoritative Colyseus WebSockets, and responsive Capacitor/PWA builds.",
    anchor: "/work/toolforge",
  },
  {
    title: "Applied AI, Audio & Computer Vision",
    detail:
      "Full-duplex 16kHz AudioWorklet voice pipelines with Ollama/Gemini routing, YuNet + EfficientNetB0 + Grad-CAM screening, MediaPipe landmarks, and stratified scikit-learn benchmarks.",
    anchor: "/work/xero",
  },
  {
    title: "Real-Time WebGL & Motion Engineering",
    detail:
      "Half-float GPU Navier-Stokes fluid simulation, procedural GLSL chrome shaders, unified gsap.ticker scheduling, and adaptive frame-time quality scaling.",
    anchor: "/lab",
  },
];

export const projects: ProjectEntry[] = [
  {
    slug: "xero",
    name: "XERO",
    subtitle: "AI Voice & Desktop Companion + XERO Studio",
    status: "Working Prototype",
    categories: ["Artificial Intelligence", "Desktop", "Full-Stack"],
    featured: true,
    previewKind: "xero",
    summary:
      "Real-time voice and desktop companion centered on a floating OLED Dynamic Island with a 16-emotion state machine, full-duplex Gemini Live audio streaming, Ollama/LM Studio routing, and an independent XERO Studio control window.",
    problem:
      "Desktop AI tools often force heavy Electron/cloud lock-in or expose keys client-side; XERO unifies offline deterministic tools, local LLMs, and server-proxied live voice behind a zero-idle-cost interface.",
    stack: ["React", "TypeScript", "Express", "Vite PWA", "AudioWorklet", "@google/genai", "Ollama"],
    repoUrl: "https://github.com/MauryaKandula/Xero",
    metricsSummary: "16kHz full-duplex PCM capture + 16 emotion states + 4 routing modes",
    limitationNote: "npm run package exports an unsigned portable archive (XERO-Desktop-Suite.zip), not a code-signed OS installer.",
    hasCaseStudy: true,
  },
  {
    slug: "cyber-notes",
    name: "CyberNotes",
    subtitle: "Hardware-Accelerated Windows Sticky Notes (v2.1.0)",
    status: "Released",
    categories: ["Desktop", "Developer Tools"],
    featured: true,
    previewKind: "cyber-notes",
    summary:
      "Minimal, hardware-accelerated cyberpunk neon sticky notes for Windows built with PyQt6 and native x64 packaging, supporting 144Hz+ compositor move/resize, gliding neon caret, freehand ink, live link/tag highlighting, and SQLite WAL recovery.",
    problem:
      "Built-in sticky note utilities stutter during window drags on high-refresh displays and lack structured tag parsing, sketching, and soft-delete note restoration.",
    stack: ["Python", "PyQt6", "SQLite WAL", "Windows x64 EXE"],
    repoUrl: "https://github.com/MauryaKandula/cyber-notes",
    releaseUrl: "https://github.com/MauryaKandula/cyber-notes/releases/tag/v2.1.0",
    metricsSummary: "Released v2.1.0 Windows Setup ZIP & standalone CyberNotes.exe",
    limitationNote: "Single-user local Windows SQLite persistence; no cloud multi-device sync.",
    hasCaseStudy: true,
  },
  {
    slug: "toolforge",
    name: "ToolForge",
    subtitle: "Five-Module Developer Workflow Platform",
    status: "Development Preview",
    categories: ["Full-Stack", "Developer Tools", "Automation"],
    featured: true,
    previewKind: "toolforge",
    summary:
      "Unified developer toolkit pairing five interactive workflows—RepoLens, InterviewLab, PlacementForge, PortfolioDeploy, and FreelanceOS—on React 19, TypeScript, Express 4, Node.js 24 built-in SQLite, and Vitest.",
    problem:
      "Early-career developers juggle disconnected sites for codebase onboarding, DSA practice, resume keyword tailoring, portfolio bundling, and freelance scoping.",
    stack: ["React 19", "TypeScript", "Vite 8", "Tailwind CSS 4", "Express 4", "node:sqlite", "Vitest"],
    repoUrl: "https://github.com/MauryaKandula/Web-dev/tree/main/ToolForge",
    metricsSummary: "5 dedicated modules with per-workflow Vitest test suites",
    limitationNote: "Development preview only: live payments, storefront listings, and creator payouts are inactive; RepoLens parses local manifests.",
    hasCaseStudy: true,
  },
  {
    slug: "deepguard",
    name: "DeepGuard",
    subtitle: "Experimental Face-Crop Deepfake Screening & Grad-CAM",
    status: "Experimental Research",
    categories: ["Computer Vision", "Artificial Intelligence", "Machine Learning", "Research"],
    featured: true,
    previewKind: "deepguard",
    summary:
      "Local face-screening pipeline pairing OpenCV YuNet face detection, Keras EfficientNetB0 classification, Grad-CAM visual attribution, and a Flask-SocketIO review dashboard for images, sampled clips, and camera frames.",
    problem:
      "Opaque binary scores give no visual reason why a crop was flagged; DeepGuard combines deterministic face extraction with Grad-CAM overlays on loopback.",
    stack: ["Python 3.12", "TensorFlow / Keras", "EfficientNetB0", "OpenCV YuNet", "Grad-CAM", "Flask-SocketIO", "pytest"],
    repoUrl: "https://github.com/MauryaKandula/deepguard-ai",
    metricsSummary: "70% accuracy on YuNet face crops (50-image Kaggle pilot test); 21 pytest checks",
    limitationNote: "Small experimental pilot (256 train / 50 val / 50 test portraits); cannot verify identity, liveness, or social-media provenance.",
    hasCaseStudy: true,
  },
  {
    slug: "ryft-io",
    name: "RYFT.io",
    subtitle: "Real-Time Multiplayer Space Arena (Pocket Fleet)",
    status: "Working Prototype",
    categories: ["Game Development", "Full-Stack", "Android and Mobile"],
    featured: true,
    previewKind: "ryft-io",
    summary:
      "Server-authoritative 2D cyberpunk space combat arena featuring three factions, Mothership hangar weapon customization, Colyseus WebSocket rooms, procedural vector spacecraft rendering, synthesized Web Audio, and Capacitor mobile config.",
    problem:
      "Delivering responsive multiplayer space combat in browsers and mobile shells without trusting client-side hit registration or shipping heavy audio/sprite bundles.",
    stack: ["React", "TypeScript", "Node.js", "Express", "Colyseus", "WebSockets", "Capacitor", "Web Audio"],
    repoUrl: "https://github.com/MauryaKandula/Ryft.io",
    metricsSummary: "3 factions · authoritative Colyseus state sync · procedural vector & audio engines",
    limitationNote: "Multiplayer matches require running the Node.js/Colyseus server; static hosting alone does not run game rooms.",
    hasCaseStudy: true,
  },
  {
    slug: "angel-x",
    name: "Angel X",
    subtitle: "Transparent Desktop AI HUD & Local Whisper Transcription (v1.0.0)",
    status: "Released",
    categories: ["Artificial Intelligence", "Desktop"],
    featured: true,
    previewKind: "angel-x",
    summary:
      "Lightweight 75px floating Electron AI HUD for Windows and Linux designed for personal desktop productivity, accessibility overlays, multi-provider BYOK routing, and local whisper.cpp speech-to-text transcription.",
    problem:
      "Full-window chat apps force constant Alt-Tab context switches during study or coding sessions; Angel X keeps accessible AI and local transcription in a low-footprint bar.",
    stack: ["JavaScript", "Electron", "Node.js", "whisper.cpp", "AudioWorklet"],
    repoUrl: "https://github.com/MauryaKandula/angel-x",
    releaseUrl: "https://github.com/MauryaKandula/angel-x/releases/tag/v1.0.0",
    metricsSummary: "Released v1.0.0 Windows EXE/ZIP & Linux AppImages; CI + 562-test suite",
    limitationNote: "Intended for personal productivity, accessibility, and consent-based transcription; requires local model or user BYOK keys.",
    hasCaseStudy: true,
  },
  {
    slug: "drive-safe-ai",
    name: "Drive Safe AI",
    subtitle: "Stationary Driver Drowsiness & Landmark Lab",
    status: "Experimental Research",
    categories: ["Computer Vision", "Artificial Intelligence", "Research"],
    featured: true,
    previewKind: "drive-safe-ai",
    summary:
      "Andhra University B.Tech CSE internship research prototype measuring MediaPipe facial landmarks (EAR, MAR, head yaw) with 3-second calibration, escalating audio warnings, and SQLite trip rubrics.",
    problem:
      "Demonstrate real-time geometric drowsiness indicators (eye closure, yawning, head turns) locally without claiming unverified neural object detection before dataset review.",
    stack: ["Python 3.12", "MediaPipe Face Landmarker", "OpenCV", "Flask", "SQLite", "YOLOv8s pipeline", "pytest"],
    repoUrl: "https://github.com/MauryaKandula/drive-safe-ai",
    metricsSummary: "3.33 ms median / 5.54 ms p95 smoke latency across 30 frames (STATUS.md)",
    limitationNote: "MediaPipe landmark mode is functional; YOLOv8s phone detection requires supplying a reviewed Roboflow export. Stationary lab only.",
    hasCaseStudy: true,
  },
  {
    slug: "chocotreat",
    name: "ChocoTreat",
    subtitle: "Mobile-First Artisan Boutique & Custom Box Builder",
    status: "Deployed",
    categories: ["Full-Stack", "Android and Mobile"],
    featured: true,
    previewKind: "chocotreat",
    summary:
      "Production-deployed mobile-first boutique for handcrafted chocolates with real-time catalog filtering, interactive 6/12/24-piece gift box builder, foil wrapper customization, pincode checker, and formatted WhatsApp inquiry checkout.",
    problem:
      "Enable small-batch custom chocolate orders with multi-piece assortment customization and local delivery checks without heavy e-commerce backend overhead.",
    stack: ["React", "TypeScript", "Tailwind CSS", "Motion", "Vite", "GitHub Pages CI"],
    repoUrl: "https://github.com/MauryaKandula/Choco-Treats",
    liveUrl: "https://mauryakandula.github.io/Choco-Treats/",
    metricsSummary: "Live GitHub Pages deployment with 6/12/24-piece custom configurator",
    limitationNote: "Uses an inquiry-based WhatsApp checkout flow (plus clipboard Demo Mode), not an online payment gateway.",
    hasCaseStudy: true,
  },
  {
    slug: "duplicate-cleaner",
    name: "DuplicateCleaner",
    subtitle: "Zero-Dependency SHA-256 Windows Duplicate Finder",
    status: "Released",
    categories: ["Desktop", "Automation", "Developer Tools"],
    featured: false,
    previewKind: "duplicate-cleaner",
    summary:
      "MIT-licensed Windows utility built purely on Python's standard library that combines file-size pre-filtering with background-threaded SHA-256 hashing and recoverable-space previews.",
    problem:
      "Avoid slow full-disk hashing and false filename matches while keeping a desktop GUI responsive during recursive folder scans.",
    stack: ["Python", "tkinter", "hashlib (SHA-256)", "threading"],
    repoUrl: "https://github.com/MauryaKandula/DuplicateCleaner",
    metricsSummary: "Zero external pip dependencies · two-stage size + SHA-256 filter",
    limitationNote: "Executes direct deletion after user selection preview; no internal recycle-bin undo journal.",
    hasCaseStudy: true,
  },
  {
    slug: "digit-recognition",
    name: "Handwritten Digit Recognition",
    subtitle: "5-Model UCI Benchmark & Writer-Separated Evaluation",
    status: "Academic Project",
    categories: ["Machine Learning", "Computer Vision", "Research"],
    featured: false,
    previewKind: "digit-recognition",
    summary:
      "End-to-end classification benchmark comparing Calibrated RBF SVM, Random Forest, KNN, MLP, and Logistic Regression via 5-fold stratified CV on UCI Optical Digits (3,823 train / 1,797 writer-separated test).",
    problem:
      "Prevent writer-identity data leakage while rigorously comparing classical and neural classifiers on normalized handwritten digit matrices.",
    stack: ["Python 3.11+", "scikit-learn", "Streamlit", "pandas", "matplotlib"],
    repoUrl: "https://github.com/MauryaKandula/aiml-internship-digit-recognition",
    metricsSummary: "97.11% accuracy · 97.09% balanced accuracy · 97.10% Macro F1 (writer-separated test)",
    limitationNote: "Trained on 8x8 downsampled UCI grids; external image uploads depend on clean foreground contrast.",
    hasCaseStudy: true,
  },
  {
    slug: "customer-segmentation",
    name: "Wholesale Customer Segmentation",
    subtitle: "K-Means vs. GMM Clustering, Stability ARI & PCA Dashboard",
    status: "Academic Project",
    categories: ["Machine Learning", "Research"],
    featured: false,
    previewKind: "customer-segmentation",
    summary:
      "Unsupervised segmentation study across 440 UCI wholesale accounts comparing K-Means and Gaussian Mixture Models (k = 2..8) after log1p + StandardScaler transforms, with 5-seed ARI stability and PCA projections.",
    problem:
      "Evaluate skewed spending clusters objectively across multiple internal indices rather than over-claiming crisp business segments.",
    stack: ["Python 3.11+", "scikit-learn", "PCA", "Streamlit", "pandas"],
    repoUrl: "https://github.com/MauryaKandula/aiml-internship-customer-segmentation",
    metricsSummary: "Best Silhouette 0.2903 (K-Means k=2) · 1.0000 5-seed ARI stability",
    limitationNote: "Modest cluster separation (0.2903 silhouette) on 440 historical records; exploratory diagnostic only.",
    hasCaseStudy: true,
  },
  {
    slug: "mindmate",
    name: "MindMate",
    subtitle: "Chatbase Web Interface & Archived Mobile Wrapper",
    status: "Working Prototype",
    categories: ["Artificial Intelligence", "Android and Mobile"],
    featured: false,
    previewKind: "mindmate",
    summary:
      "Distraction-free HTML/CSS web shell embedding a hosted Chatbase conversational agent alongside an archived early Android debug APK package.",
    problem:
      "Provide a clean, uncluttered interface for conversational Q&A without custom model hosting overhead.",
    stack: ["HTML5", "CSS3", "Chatbase Embed", "Android Debug APK (Archived)"],
    repoUrl: "https://github.com/MauryaKandula/MindMate",
    limitationNote: "Client wrapper over third-party hosted Chatbase inference; explicitly non-clinical and not medical/crisis care.",
    hasCaseStudy: false,
  },
  {
    slug: "github-profile-system",
    name: "Developer Profile & Mission Board",
    subtitle: "Custom SVG Telemetry & Curated GitHub Index",
    status: "Deployed",
    categories: ["Developer Tools"],
    featured: false,
    previewKind: "profile",
    summary:
      "Structured GitHub profile repository (`MauryaKandula`) organizing released builds, live deployments, custom SVG telemetry cards (`system-panel.svg`), and technical stack loadouts.",
    problem:
      "Surface verified builds, release downloads, and contact channels immediately on GitHub without noisy boilerplate badges.",
    stack: ["SVG", "Markdown", "HTML"],
    repoUrl: "https://github.com/MauryaKandula/MauryaKandula",
    liveUrl: "https://github.com/MauryaKandula",
    limitationNote: "Profile documentation layer rather than a standalone executable.",
    hasCaseStudy: false,
  },
  {
    slug: "xero-os",
    name: "XERO OS",
    subtitle: "Beyond applications. Intelligence at the operating system level.",
    status: "In Active Development",
    categories: ["Artificial Intelligence", "Desktop", "Automation"],
    featured: false,
    previewKind: "ai-os",
    summary: "An offline-first, AI-native operating system environment designed to integrate natural-language interaction, intelligent automation and contextual assistance directly into personal computing.",
    problem: "How can local AI act across a desktop under explicit user permissions?",
    stack: ["Linux", "Debian", "KDE", "Qt", "Python", "Rust", "Ollama", "llama.cpp", "SQLite", "FAISS", "D-Bus", "Polkit", "systemd"],
    limitationNote: "Planned architecture and capabilities only. No public build or confirmed feature list yet.",
    hasCaseStudy: false,
  },
];

export const xeroOS = projects.find(p => p.slug === "xero-os")!;
export const osPlan = [
  ["Desktop", "Linux kernel, Debian-based distribution and KDE/Qt desktop. Planned natural-language system control, voice interaction and a bootable distribution."],
  ["Local intelligence", "Ollama or llama.cpp for local inference, SQLite and FAISS for semantic memory. Planned local assistant, semantic file management and autonomous workflows."],
  ["System services", "Python and Rust services with D-Bus, Polkit and systemd. Planned permission-controlled AI agents, predictive resource management, system diagnostics and security monitoring."],
] as const;

export const skillGroups: SkillGroup[] = [
  {
    title: "Desktop & Native Systems",
    summary: "Window compositors, crash-safe local storage, OS IPC bridges, and zero-dependency tooling.",
    skills: [
      { name: "Python & PyQt6", projects: ["CyberNotes v2.1.0", "DuplicateCleaner"], href: "/work/cyber-notes" },
      { name: "Electron & Node IPC", projects: ["Angel X v1.0.0"], href: "/work/angel-x" },
      { name: "SQLite (WAL & node:sqlite)", projects: ["CyberNotes", "ToolForge", "DeepGuard"], href: "/work/toolforge" },
      { name: "SHA-256 & Threaded I/O", projects: ["DuplicateCleaner"], href: "/work/duplicate-cleaner" },
    ],
  },
  {
    title: "Full-Stack & Real-Time Web",
    summary: "Typed client architectures, Express backends, authoritative multiplayer rooms, and PWA builds.",
    skills: [
      { name: "React 19 & Next.js", projects: ["MAURYA / ZERO", "ToolForge", "XERO", "ChocoTreat"], href: "/work/toolforge" },
      { name: "TypeScript (Strict)", projects: ["ToolForge", "XERO", "RYFT.io", "ChocoTreat"], href: "/work/ryft-io" },
      { name: "Express & Node.js", projects: ["ToolForge", "XERO", "RYFT.io"], href: "/work/xero" },
      { name: "Colyseus & Socket.IO", projects: ["RYFT.io", "DeepGuard"], href: "/work/ryft-io" },
    ],
  },
  {
    title: "Applied AI, Voice & Routing",
    summary: "Full-duplex audio capture, local transcription, hybrid offline/local/cloud inference.",
    skills: [
      { name: "AudioWorklet & Web Audio", projects: ["XERO", "Angel X", "RYFT.io"], href: "/work/xero" },
      { name: "Gemini Live & @google/genai", projects: ["XERO"], href: "/work/xero" },
      { name: "Ollama / LM Studio Proxying", projects: ["XERO"], href: "/work/xero" },
      { name: "whisper.cpp Sidecar", projects: ["Angel X v1.0.0"], href: "/work/angel-x" },
    ],
  },
  {
    title: "Computer Vision & Machine Learning",
    summary: "Leakage-free evaluation splits, landmark geometry, explainable CNN heatmaps, and clustering diagnostics.",
    skills: [
      { name: "TensorFlow / EfficientNetB0 + Grad-CAM", projects: ["DeepGuard"], href: "/work/deepguard" },
      { name: "OpenCV YuNet & MediaPipe", projects: ["DeepGuard", "Drive Safe AI"], href: "/work/drive-safe-ai" },
      { name: "scikit-learn & Stratified CV", projects: ["Digit Recognition", "Customer Segmentation"], href: "/work/digit-recognition" },
      { name: "PCA, K-Means & GMM Stability", projects: ["Customer Segmentation"], href: "/work/customer-segmentation" },
    ],
  },
  {
    title: "Real-Time Graphics & Motion",
    summary: "GPU framebuffer simulations, procedural shaders, unified animation ticks, and adaptive quality.",
    skills: [
      { name: "Three.js & React Three Fiber", projects: ["MAURYA / ZERO"], href: "/lab" },
      { name: "GLSL Navier-Stokes & PBR Chrome", projects: ["MAURYA / ZERO"], href: "/lab" },
      { name: "GSAP ScrollTrigger & Springs", projects: ["MAURYA / ZERO", "ChocoTreat"], href: "/lab" },
      { name: "HTML5 Canvas & Procedural Art", projects: ["RYFT.io", "Engineering Lab"], href: "/work/ryft-io" },
    ],
  },
];

export const githubSnapshot: GitHubRepoItem[] = [
  {
    name: "deepguard-ai",
    language: "Python",
    description: "Local deepfake screening for images, video and live camera · TensorFlow, OpenCV and Flask",
    htmlUrl: "https://github.com/MauryaKandula/deepguard-ai",
    updatedAt: "2026-12-11",
  },
  {
    name: "drive-safe-ai",
    language: "Python",
    description: "Real-time driver drowsiness and distraction detection internship project",
    htmlUrl: "https://github.com/MauryaKandula/drive-safe-ai",
    updatedAt: "2026-12-11",
  },
  {
    name: "aiml-internship-customer-segmentation",
    language: "Python",
    description: "Wholesale customer segmentation on UCI data, comparing K-Means and Gaussian Mixtures with Streamlit",
    htmlUrl: "https://github.com/MauryaKandula/aiml-internship-customer-segmentation",
    updatedAt: "2026-11-21",
  },
  {
    name: "Choco-Treats",
    language: "TypeScript",
    description: "Handcrafted artisan chocolate boutique with custom gift box builder and WhatsApp checkout",
    htmlUrl: "https://github.com/MauryaKandula/Choco-Treats",
    homepage: "https://mauryakandula.github.io/Choco-Treats/",
    updatedAt: "2026-11-16",
  },
  {
    name: "aiml-internship-digit-recognition",
    language: "Python",
    description: "UCI handwritten-digit classification benchmark comparing five models with Streamlit demo",
    htmlUrl: "https://github.com/MauryaKandula/aiml-internship-digit-recognition",
    updatedAt: "2026-11-16",
  },
  {
    name: "Xero",
    language: "TypeScript",
    description: "Animated AI companion with offline tools, local LLM support, and Gemini Live streaming",
    htmlUrl: "https://github.com/MauryaKandula/Xero",
    updatedAt: "2026-11-16",
  },
  {
    name: "Web-dev",
    language: "TypeScript",
    description: "ToolForge developer toolkit preview with five workflow tools, React client, and Express API",
    htmlUrl: "https://github.com/MauryaKandula/Web-dev/tree/main/ToolForge",
    updatedAt: "2026-11-16",
  },
  {
    name: "Ryft.io",
    language: "TypeScript",
    description: "Real-time multiplayer cyberpunk space arena with faction ship loadouts and Colyseus matches",
    htmlUrl: "https://github.com/MauryaKandula/Ryft.io",
    updatedAt: "2026-11-16",
  },
  {
    name: "DuplicateCleaner",
    language: "Python",
    description: "Windows duplicate-file finder using SHA-256 content checks and size pre-filtering",
    htmlUrl: "https://github.com/MauryaKandula/DuplicateCleaner",
    updatedAt: "2026-11-16",
  },
  {
    name: "MindMate",
    language: "HTML",
    description: "Lightweight browser demo embedding a hosted Chatbase chatbot interface",
    htmlUrl: "https://github.com/MauryaKandula/MindMate",
    updatedAt: "2026-11-16",
  },
  {
    name: "cyber-notes",
    language: "Python",
    description: "Hardware-accelerated Cyberpunk Neon Sticky Notes for Windows (PyQt6 + x64 EXE)",
    htmlUrl: "https://github.com/MauryaKandula/cyber-notes",
    releaseTag: "v2.1.0",
    updatedAt: "2026-11-12",
  },
  {
    name: "angel-x",
    language: "JavaScript",
    description: "Transparent desktop AI HUD for Windows/Linux with BYOK model routing and local Whisper STT",
    htmlUrl: "https://github.com/MauryaKandula/angel-x",
    releaseTag: "v1.0.0",
    updatedAt: "2026-11-08",
  },
  {
    name: "MauryaKandula",
    language: "Markdown / SVG",
    description: "GitHub profile repository with custom system telemetry panel and mission index",
    htmlUrl: "https://github.com/MauryaKandula/MauryaKandula",
    updatedAt: "2026-11-10",
  },
];

// Release dates are the published_at UTC dates of the linked GitHub tags.
export const milestones = [
  { date: identity.educationPeriod, title: identity.degree, detail: identity.university, href: "/resume" },
  { date: "05 Nov 2026", title: "CyberNotes v2.1.0", detail: "Windows release", href: "/work/cyber-notes" },
  { date: "06 Nov 2026", title: "Angel X v1.0.0", detail: "Windows and Linux release", href: "/work/angel-x" },
];

export const chapters = [
  ["surface", "I · Surface"],
  ["descent", "II · Descent"],
  ["xero-os", "III · Intelligence"],
  ["work", "IV · Systems"],
  ["lab-preview", "V · The Lab"],
  ["frontier", "VI · Beyond"],
  ["contact", "VII · The Core"],
] as const;

export const journeys = [
  ["Engineering", "/#work"], ["Applied AI", "/work/deepguard"], ["Recruiter view", "/hire"], ["Lab", "/lab"],
] as const;

export const frontier = [
  { name: "ATLAS", field: "Distributed systems", title: "Where does traffic go when a service fails?",
    detail: "Take a replica offline and watch a fixed batch of requests move through a simulated gateway." },
  { name: "PRISM", field: "Model reliability", title: "Which predictions should we trust?",
    detail: "Change the classification threshold to trade missed positives against false alarms on a synthetic sample." },
  { name: "ECHO", field: "Local retrieval", title: "Can a notebook find the right build?",
    detail: "Rank public project notes by the number of matching words. This prototype uses local keyword retrieval without an external model." },
] as const;
