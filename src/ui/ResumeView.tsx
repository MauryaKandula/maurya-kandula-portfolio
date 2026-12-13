"use client";
import { identity } from "@/content";
import { withBase } from "@/lib/siteConfig";
import MagneticLink from "./MagneticLink";

export default function ResumeView() {
  return (
    <main className="page-main resume-main">
      <div className="resume-actions no-print">
        <div>
          <p className="eyebrow">ATS-Friendly Single-Page Resume</p>
          <h1>{identity.fullName}</h1>
        </div>
        <div className="hero-cta">
          <MagneticLink primary href={withBase(identity.resumePdf)} download="Maurya_Kandula_Resume.pdf" cursor="PDF">
            Download PDF (/resume.pdf)
          </MagneticLink>
          <button type="button" className="btn" onClick={() => window.print()}>
            Print / Save PDF
          </button>
        </div>
      </div>

      <article className="ats-sheet" aria-label="One-Page Engineering Resume">
        <header className="ats-header">
          <h2>{identity.fullName.toUpperCase()}</h2>
          <p className="ats-role">{identity.roles}</p>
          <p className="ats-contact mono">
            {identity.location} · <a href={`mailto:${identity.email}`}>{identity.email}</a> ·{" "}
            <a href={identity.github} target="_blank" rel="noreferrer">github.com/MauryaKandula</a>
          </p>
        </header>

        <section>
          <h3>EDUCATION</h3>
          <div className="ats-row">
            <strong>{identity.university}</strong>
            <span className="mono">{identity.educationPeriod}</span>
          </div>
          <p>{identity.degree}</p>
        </section>

        <section>
          <h3>TECHNICAL SKILLS</h3>
          <ul className="ats-skills">
            <li><strong>Languages:</strong> TypeScript, Python, JavaScript, SQL, HTML5, CSS3, GLSL</li>
            <li><strong>Web & Real-Time:</strong> React 19, Next.js 16, Node.js 24, Express 4, Tailwind CSS, Vite, Colyseus WebSockets, Three.js / R3F</li>
            <li><strong>Desktop & Storage:</strong> PyQt6, Electron, SQLite (WAL & node:sqlite), Tkinter, Windows x64 Packaging, AudioWorklet</li>
            <li><strong>Applied AI & ML:</strong> TensorFlow / Keras, OpenCV YuNet, MediaPipe, scikit-learn, Grad-CAM, whisper.cpp, Ollama, Gemini Live API</li>
          </ul>
        </section>

        <section>
          <h3>SELECTED ENGINEERING PROJECTS</h3>
          <div className="ats-project">
            <div className="ats-row">
              <strong>XERO — AI Voice & Desktop Companion (Working Prototype)</strong>
              <span className="mono">React, TypeScript, Express, Gemini Live, Ollama</span>
            </div>
            <ul>
              <li>Built floating Dynamic Island UI and independent XERO Studio window synced via BroadcastChannel with zero idle render cost.</li>
              <li>Implemented 16kHz AudioWorklet voice capture with barge-in flush and 4-mode routing across Offline Core, local LLMs, and server-side Gemini.</li>
            </ul>
          </div>

          <div className="ats-project">
            <div className="ats-row">
              <strong>CyberNotes v2.1.0 — Hardware-Accelerated Windows Sticky Notes (Released)</strong>
              <span className="mono">Python, PyQt6, SQLite WAL, Windows x64 EXE</span>
            </div>
            <ul>
              <li>Engineered frameless Windows notes using native startSystemMove/8-edge compositor hooks, freehand ink, tag/URL highlighting, and SQLite WAL recovery.</li>
              <li>Packaged standalone CyberNotes.exe and Setup.bat installer under GitHub Release v2.1.0.</li>
            </ul>
          </div>

          <div className="ats-project">
            <div className="ats-row">
              <strong>ToolForge — Five-Module Developer Workflow Platform (Development Preview)</strong>
              <span className="mono">React 19, TypeScript, Express 4, node:sqlite, Vitest</span>
            </div>
            <ul>
              <li>Built five workflow tools (RepoLens, InterviewLab, PlacementForge, PortfolioDeploy, FreelanceOS) with per-tool Vitest suites and SQLite storage.</li>
              <li>Implemented server-side Razorpay order and webhook signature verification scaffolding (live checkout inactive in preview).</li>
            </ul>
          </div>

          <div className="ats-project">
            <div className="ats-row">
              <strong>RYFT.io & Angel X v1.0.0 — Multiplayer Arena & Desktop AI HUD</strong>
              <span className="mono">Colyseus WebSockets · Electron, whisper.cpp</span>
            </div>
            <ul>
              <li>RYFT.io: Implemented server-authoritative Colyseus game rooms, 3 factions, procedural vector ships, and Web Audio synthesis.</li>
              <li>Angel X: Built a 75px compact Windows/Linux Electron HUD with BYOK routing and local whisper.cpp transcription for personal productivity.</li>
            </ul>
          </div>

          <div className="ats-project">
            <div className="ats-row">
              <strong>Applied ML & Vision Benchmarks (Handwritten Digits, Customer Segmentation, DeepGuard, Drive Safe AI)</strong>
              <span className="mono">scikit-learn, TensorFlow, YuNet, MediaPipe</span>
            </div>
            <ul>
              <li>Digit Recognition: Benchmarked 5 classifiers (5-fold stratified CV); selected Calibrated RBF SVM reached 97.11% accuracy and 97.10% Macro F1 on 1,797 writer-separated test samples.</li>
              <li>Customer Segmentation: Compared K-Means vs. GMM (k=2..8) on 440 UCI accounts with log1p scaling and 5-seed ARI stability (1.0000 at k=2, silhouette 0.2903).</li>
              <li>DeepGuard & Drive Safe AI: Local YuNet + EfficientNetB0 + Grad-CAM pilot (70% crop accuracy on 50 test images) and MediaPipe EAR/MAR/yaw lab (3.33 ms median smoke latency).</li>
            </ul>
          </div>

          <div className="ats-project">
            <div className="ats-row">
              <strong>ChocoTreat (Deployed) & DuplicateCleaner (Released)</strong>
              <span className="mono">React, TypeScript, Motion · Python, SHA-256</span>
            </div>
            <ul>
              <li>Deployed mobile-first boutique with 6/12/24-piece gift box configurator, pincode check, and WhatsApp inquiry checkout on GitHub Pages.</li>
              <li>Built zero-dependency Python/tkinter duplicate finder pairing byte-size pre-filtering with threaded SHA-256 hashing.</li>
            </ul>
          </div>
        </section>
      </article>
    </main>
  );
}
