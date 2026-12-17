"use client";
import { useState } from "react";
import Link from "next/link";

interface CorePillar {
  id: string;
  label: string;
  principle: string;
  tradeoff: string;
  stack: string[];
  proofHref: string;
  proofLabel: string;
}

const PROOF_METRICS = [
  { value: "14", label: "Public Entries" },
  { value: "11", label: "Technical Case Studies" },
  { value: "97.11%", label: "UCI Digit Accuracy" },
  { value: "144Hz+", label: "Windows PyQt6 Craft" },
  { value: "60 FPS", label: "WebGL2 Fluid Target" },
];

const CORE_PILLARS: CorePillar[] = [
  {
    id: "desktop",
    label: "Local-First Desktop",
    principle: "Software should survive offline drops, power loss, and high-refresh monitors without cloud lock-in.",
    tradeoff: "Chose PyQt6 + SQLite WAL in CyberNotes (v2.1.0) and Electron + whisper.cpp sidecars in Angel X (v1.0.0) over cloud-tethered editors.",
    stack: ["Python", "PyQt6", "SQLite WAL", "Electron", "SHA-256"],
    proofHref: "/work/cyber-notes",
    proofLabel: "Inspect CyberNotes Case Study ↗",
  },
  {
    id: "ai-voice",
    label: "Real-Time Voice & AI",
    principle: "AI assistants need explicit fallback paths—deterministic tools offline, local Ollama/llama.cpp when private, cloud live streaming when permitted.",
    tradeoff: "Built 16kHz AudioWorklet full-duplex routing with 4 fallback modes in XERO, and designed Polkit + D-Bus gates for planned XERO OS.",
    stack: ["AudioWorklet", "@google/genai", "Ollama", "llama.cpp", "Polkit"],
    proofHref: "/work/xero",
    proofLabel: "Inspect XERO Voice Pipeline ↗",
  },
  {
    id: "ml-vision",
    label: "Empirical ML & Vision",
    principle: "Report writer-separated splits, error modes, and small-sample limits honestly instead of inflated accuracy claims.",
    tradeoff: "Paired EfficientNetB0 with YuNet + Grad-CAM heatmaps in DeepGuard (70% 50-image pilot) and stratified 5-family evaluation in Digit Recognition.",
    stack: ["scikit-learn", "TensorFlow", "OpenCV YuNet", "MediaPipe", "Grad-CAM"],
    proofHref: "/work/digit-recognition",
    proofLabel: "Inspect ML Benchmark ↗",
  },
  {
    id: "graphics",
    label: "GPU Graphics & Motion",
    principle: "One animation clock, zero stray requestAnimationFrame loops, and full GPU resource disposal on resize or mode switch.",
    tradeoff: "Implemented half-float ping-pong Navier-Stokes FBOs, offscreen MK silhouette masks, and adaptive DPR scaling in MAURYA / ZERO.",
    stack: ["Three.js", "R3F", "GLSL", "GSAP Ticker", "Canvas 2D"],
    proofHref: "/lab",
    proofLabel: "Open Engineering Lab ↗",
  },
  {
    id: "roadmap",
    label: "Active R&D & Roadmap",
    principle: "Every frontier build is grounded in reproducible prototypes before any release claim is made.",
    tradeoff: "Exploring planned XERO OS D-Bus/Polkit privilege boundaries for local desktop AI, Rust/Tauri native packaging, ONNX Runtime edge inference, PostgreSQL indexing, and adaptive WebGL2 fluid shaders.",
    stack: ["XERO OS (Planned)", "Rust / Tauri", "ONNX Runtime", "PostgreSQL", "WebGL2"],
    proofHref: "/work/xero-os",
    proofLabel: "Inspect Planned XERO OS Architecture ↗",
  },
];

export default function CoreDna() {
  const [active, setActive] = useState(0);
  const pillar = CORE_PILLARS[active];

  return (
    <div className="core-dna reveal" aria-label="Maurya's Core engineering principles">
      <div className="core-proof-strip" role="list" aria-label="Verified engineering benchmarks">
        {PROOF_METRICS.map((m) => (
          <div key={m.label} className="core-proof-item" role="listitem">
            <strong className="mono">{m.value}</strong>
            <span>{m.label}</span>
          </div>
        ))}
      </div>

      <div className="core-tabs" role="tablist" aria-label="Engineering core pillars">
        {CORE_PILLARS.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={idx === active}
            className={`core-tab${idx === active ? " is-on" : ""}`}
            onClick={() => setActive(idx)}
          >
            <span className="mono">0{idx + 1}</span>
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      <div className="core-panel" role="tabpanel" aria-live="polite">
        <p className="core-principle">{pillar.principle}</p>
        <p className="core-tradeoff">{pillar.tradeoff}</p>
        <div className="core-foot">
          <div className="stack-row">
            {pillar.stack.map((tech) => (
              <span key={tech} className="stack-chip">{tech}</span>
            ))}
          </div>
          <Link href={pillar.proofHref} className="hero-inline-link" data-cursor="Read">
            {pillar.proofLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
