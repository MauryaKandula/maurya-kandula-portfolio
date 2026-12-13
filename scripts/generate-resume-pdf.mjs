import fs from "node:fs";
import path from "node:path";

/**
 * Generates a clean, single-page, ATS-parseable PDF 1.4 resume at public/resume.pdf
 * using built-in Type1 Helvetica / Helvetica-Bold fonts (no external PDF deps).
 * Every text line uses real PDF text operators (BT ... Tj ET) so ATS parsers extract 100% of copy.
 */
const PAGE_W = 612; // US Letter 8.5 in * 72
const PAGE_H = 792; // US Letter 11 in * 72
const LEFT = 44;
const RIGHT = 568;
const WIDTH = RIGHT - LEFT;

function esc(s) {
  return s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

// Approximate Helvetica character width ratio for line wrapping
function wrapText(text, fontSize, maxWidth) {
  const avg = fontSize * 0.49;
  const maxChars = Math.floor(maxWidth / avg);
  const words = text.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

const ops = [];
let y = PAGE_H - 42;

function addText(x, yPos, text, font = "F1", size = 9.5, rgb = [0.1, 0.12, 0.16]) {
  ops.push(`${rgb[0].toFixed(2)} ${rgb[1].toFixed(2)} ${rgb[2].toFixed(2)} rg`);
  ops.push(`BT /${font} ${size} Tf 1 0 0 1 ${x.toFixed(1)} ${yPos.toFixed(1)} Tm (${esc(text)}) Tj ET`);
}

function addRule(yPos) {
  ops.push("0.72 w 0.78 0.82 0.88 RG");
  ops.push(`${LEFT} ${yPos.toFixed(1)} m ${RIGHT} ${yPos.toFixed(1)} l S`);
}

function sectionHeader(title) {
  y -= 13;
  addText(LEFT, y, title, "F2", 10, [0.02, 0.25, 0.55]);
  y -= 4;
  addRule(y);
  y -= 12;
}

function projectBlock(name, meta, bullets) {
  addText(LEFT, y, name, "F2", 9.8, [0.06, 0.08, 0.12]);
  const metaX = RIGHT - meta.length * 4.4;
  addText(Math.max(LEFT + 190, metaX), y, meta, "F1", 8.5, [0.32, 0.36, 0.44]);
  y -= 12;
  for (const b of bullets) {
    const lines = wrapText(b, 8.9, WIDTH - 12);
    lines.forEach((ln, idx) => {
      addText(LEFT + (idx === 0 ? 0 : 9), y, idx === 0 ? `- ${ln}` : ln, "F1", 8.9, [0.16, 0.19, 0.25]);
      y -= 11;
    });
  }
  y -= 3;
}

// Header
addText(LEFT, y, "KANDULA PAUL SAKETH MAURYA", "F2", 17, [0.04, 0.07, 0.13]);
y -= 15;
addText(LEFT, y, "Software Engineering  |  Full-Stack Systems  |  Applied AI", "F2", 10, [0.05, 0.35, 0.68]);
y -= 13;
addText(LEFT, y, "Visakhapatnam, India   |   mauryakpsofficial@gmail.com   |   github.com/MauryaKandula", "F1", 9, [0.28, 0.32, 0.38]);
y -= 6;
addRule(y);
y -= 4;

// Education
sectionHeader("EDUCATION");
addText(LEFT, y, "Andhra University, Visakhapatnam", "F2", 9.8, [0.06, 0.08, 0.12]);
addText(RIGHT - 56, y, "2023 - 2027", "F1", 9, [0.3, 0.34, 0.42]);
y -= 12;
addText(LEFT, y, "B.Tech in Computer Science and Engineering", "F1", 9.2, [0.16, 0.19, 0.25]);
y -= 5;

// Technical Skills
sectionHeader("TECHNICAL SKILLS");
const skillLines = [
  ["Languages:", "TypeScript, Python, JavaScript, SQL, HTML5, CSS3, GLSL"],
  ["Web & Real-Time:", "React 19, Next.js 16, Node.js 24, Express 4, Tailwind CSS, Vite, Colyseus WebSockets, Three.js / R3F"],
  ["Desktop & Storage:", "PyQt6, Electron, SQLite (WAL & node:sqlite), Tkinter, Windows x64 Packaging, AudioWorklet"],
  ["Applied AI & ML:", "TensorFlow / Keras, OpenCV YuNet, MediaPipe, scikit-learn, Grad-CAM, whisper.cpp, Ollama, Gemini Live API"],
];
for (const [k, v] of skillLines) {
  addText(LEFT, y, k, "F2", 9, [0.08, 0.1, 0.15]);
  addText(LEFT + 95, y, v, "F1", 8.9, [0.16, 0.19, 0.25]);
  y -= 12;
}

// Selected Engineering Projects
sectionHeader("SELECTED ENGINEERING PROJECTS");

projectBlock(
  "XERO - AI Voice & Desktop Companion (Working Prototype)",
  "React, TypeScript, Express, AudioWorklet, Gemini Live, Ollama",
  [
    "Built a floating Dynamic Island UI and independent XERO Studio window with BroadcastChannel state sync and zero background render cost when closed.",
    "Implemented 16kHz PCM AudioWorklet voice capture with barge-in streaming and 4-mode routing across Offline Core, local Ollama/LM Studio, and server-side Gemini.",
  ],
);

projectBlock(
  "CyberNotes v2.1.0 - Hardware-Accelerated Sticky Notes (Released)",
  "Python, PyQt6, SQLite WAL, Windows x64 EXE",
  [
    "Engineered frameless Windows sticky notes using native startSystemMove/8-edge compositor hooks, gliding caret, freehand ink canvas, live tag/URL highlighting, and SQLite WAL recovery.",
    "Packaged standalone Windows x64 executable and Setup.bat installer under GitHub Release v2.1.0.",
  ],
);

projectBlock(
  "ToolForge - Five-Module Developer Workflow Platform (Development Preview)",
  "React 19, TypeScript, Express 4, Node.js 24 node:sqlite, Vitest",
  [
    "Built five integrated modules (RepoLens, InterviewLab, PlacementForge, PortfolioDeploy, FreelanceOS) with per-tool Vitest test suites and SQLite persistence.",
    "Implemented server-side Razorpay order/signature verification architecture (merchant checkout inactive in preview).",
  ],
);

projectBlock(
  "RYFT.io - Real-Time Multiplayer Space Arena (Working Prototype)",
  "React, TypeScript, Node.js, Colyseus WebSockets, Capacitor",
  [
    "Implemented server-authoritative Colyseus game rooms (FleetIoRoom), three playable factions, hangar loadouts, procedural vector ships, and synthesized Web Audio.",
  ],
);

projectBlock(
  "Angel X v1.0.0 - Transparent Desktop AI HUD (Released)",
  "Electron, Node.js, AudioWorklet, whisper.cpp",
  [
    "Built a 75px compact Windows/Linux desktop HUD supporting multi-provider BYOK routing and local whisper.cpp transcription for personal productivity and accessibility.",
  ],
);

projectBlock(
  "Handwritten Digit Recognition & Wholesale Customer Segmentation (Academic ML)",
  "Python, scikit-learn, PCA, Streamlit",
  [
    "Benchmarked 5 classifier families on UCI Optical Digits (5-fold CV); selected Calibrated RBF SVM achieved 97.11% accuracy and 97.10% Macro F1 on the untouched 1,797-sample writer-separated test set.",
    "Evaluated K-Means vs. GMM (k=2..8) on 440 UCI wholesale accounts with log1p scaling, 5-seed ARI stability (1.0000), and PCA visualization (best silhouette 0.2903).",
  ],
);

projectBlock(
  "DeepGuard & Drive Safe AI (Experimental Computer Vision Research)",
  "TensorFlow, EfficientNetB0, OpenCV YuNet, MediaPipe, Flask-SocketIO",
  [
    "DeepGuard: Local YuNet + EfficientNetB0 + Grad-CAM pipeline achieving 70% accuracy on detected face crops in a 50-portrait Kaggle pilot (21 pytest checks).",
    "Drive Safe AI: Stationary MediaPipe EAR/MAR/yaw drowsiness monitor with 3.33 ms median smoke inference latency.",
  ],
);

projectBlock(
  "ChocoTreat (Deployed) & DuplicateCleaner (Released)",
  "React, TypeScript, Motion, GitHub Pages  |  Python, SHA-256",
  [
    "Deployed mobile-first artisan boutique with 6/12/24-piece custom gift box builder, pincode verification, and WhatsApp inquiry checkout.",
    "Built zero-dependency Python/tkinter duplicate finder combining file-size pre-filtering with threaded SHA-256 content hashing.",
  ],
);

if (y < 36) {
  throw new Error(`Resume content overflowed single page (final y=${y})`);
}

const stream = ops.join("\n") + "\n";

const objects = [
  "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
  "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
  `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
  "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
  `6 0 obj\n<< /Length ${Buffer.byteLength(stream, "ascii")} >>\nstream\n${stream}endstream\nendobj\n`,
];

let pdf = "%PDF-1.4\n";
const offsets = [0];
for (const obj of objects) {
  offsets.push(Buffer.byteLength(pdf, "ascii"));
  pdf += obj;
}
const xrefStart = Buffer.byteLength(pdf, "ascii");
pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
for (let i = 1; i <= objects.length; i++) {
  pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
}
pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

const outPath = path.resolve(process.cwd(), "public", "resume.pdf");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, pdf, "ascii");
console.log(`Generated ${outPath} (${Buffer.byteLength(pdf, "ascii")} bytes, final y=${y.toFixed(1)})`);
