"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { osPlan, xeroOS } from "@/data/projects";
import { onTick } from "@/engine/clock";

interface TraceSample {
  id: string;
  prompt: string;
  outputs: string[];
}

interface ArchNode {
  id: string;
  label: string;
  layer: string;
  boundary: string;
}

const ARCH_NODES: ArchNode[] = [
  { id: "request", label: "Natural-Language Request", layer: "Voice / Command Bar", boundary: "Local audio or typed command; zero cloud upload required." },
  { id: "intent", label: "Local Inference", layer: "Ollama · llama.cpp", boundary: "Structured action schema parsed locally with deterministic schema validation." },
  { id: "context", label: "Context & Semantic Memory", layer: "SQLite + FAISS", boundary: "Queries local indexed workspace metadata and embeddings only." },
  { id: "permission", label: "Permission Decision", layer: "Explicit Policy Check", boundary: "Privileged or destructive actions pause for explicit user confirmation." },
  { id: "boundary", label: "D-Bus / Polkit Boundary", layer: "Scoped Auth Gate", boundary: "Isolated session privilege boundary enforcing least-privilege execution." },
  { id: "service", label: "System Service", layer: "Python & Rust Daemons", boundary: "Scoped system daemon executes verified operations and telemetry checks." },
  { id: "os", label: "Linux Desktop Environment", layer: "Debian · KDE/Qt · systemd", boundary: "Kernel cgroups, unit supervision, and native compositor integration." },
];

const SAMPLES: TraceSample[] = [
  {
    id: "notes",
    prompt: "Find my CUDA notes from last month",
    outputs: [
      "Parsed natural-language query targeting local study notes.",
      "Classified read-only semantic search intent (cuda, last 30 days).",
      "Matched 3 local markdown files via FAISS + SQLite timestamp filter.",
      "Read-only user scope approved automatically without privilege escalation.",
      "Read snippet headers through scoped local file indexer.",
      "Read from user home filesystem without network calls.",
      "Surfaced ranked local paths and summary directly in KDE overlay.",
    ],
  },
  {
    id: "cpu",
    prompt: "Inspect CPU spike & pause heavy jobs",
    outputs: [
      "Captured system diagnostics intent from command bar.",
      "Mapped request to process inspection and user-session throttling.",
      "Read recent resource telemetry history from local SQLite ring buffer.",
      "Polkit prompts user before sending SIGSTOP to non-foreground build worker.",
      "Rust resource daemon queries /proc & systemd unit cgroups over D-Bus.",
      "Linux scheduler and systemd slice pause target worker cleanly.",
      "Reported freed CPU headroom and one-click resume action.",
    ],
  },
  {
    id: "offline",
    prompt: "Summarize local PDFs offline",
    outputs: [
      "Queued local document folder summary in air-gapped profile.",
      "Selected quantized local GGUF model via llama.cpp runner.",
      "Chunked PDF text into temporary in-memory FAISS vectors.",
      "Verified network-off policy; no external inference endpoints allowed.",
      "Python worker streamed page chunks to local inference daemon.",
      "Bounded GPU/RAM allocation via systemd memory limits.",
      "Produced local markdown brief with source page citations.",
    ],
  },
  {
    id: "backup",
    prompt: "Run permission-gated workspace backup",
    outputs: [
      "Received scheduled snapshot request for active dev workspace.",
      "Resolved target directory, exclude rules, and checksum mode.",
      "Checked previous snapshot manifest in local SQLite state.",
      "Polkit required explicit authorization before mounting backup target.",
      "Service verified destination free space and SHA-256 deltas.",
      "Debian block/filesystem layer wrote incremental snapshot cleanly.",
      "Logged verified archive hash and timestamp to local audit trail.",
    ],
  },
];

export default function XeroOsStage() {
  const [sampleIdx, setSampleIdx] = useState(0);
  const [activeStep, setActiveStep] = useState(3);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    let elapsed = 0;
    return onTick((dt) => {
      elapsed += dt;
      if (elapsed >= 0.95) {
        elapsed = 0;
        setActiveStep((s) => (s + 1) % ARCH_NODES.length);
      }
    }, 5);
  }, [playing]);

  const sample = SAMPLES[sampleIdx];
  const node = ARCH_NODES[activeStep];

  return (
    <section id="xero-os" className="block xero-stage" aria-labelledby="xero-os-h">
      <div className="xero-head reveal">
        <div>
          <p className="eyebrow">CHAPTER III — INTELLIGENCE · {xeroOS.status}</p>
          <h2 id="xero-os-h" className="xero-title">{xeroOS.name}</h2>
          <p className="xero-tagline">{xeroOS.subtitle}</p>
        </div>
        <div className="xero-head-meta">
          <span className="status-pill">Planned Architecture</span>
          <Link className="btn-ghost" href="/work/xero" data-cursor="Read">
            Separate XERO Companion ↗
          </Link>
        </div>
      </div>

      <p className="lede xero-desc reveal">{xeroOS.summary}</p>

      <div className="xero-tracer reveal" aria-label="Planned XERO OS request flow simulation">
        <div className="xero-tracer-bar">
          <span className="mono pv-tag">CONCEPTUAL FLOW SIMULATION · PLANNED ARCHITECTURE</span>
          <button
            type="button"
            className="pv-toggle"
            aria-pressed={playing}
            onClick={() => setPlaying((v) => !v)}
          >
            {playing ? "Pause Trace" : "Auto Trace"}
          </button>
        </div>

        <div className="xero-prompts" role="group" aria-label="Sample requests">
          {SAMPLES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              className={`xero-prompt-btn${idx === sampleIdx ? " is-on" : ""}`}
              aria-pressed={idx === sampleIdx}
              onClick={() => {
                setSampleIdx(idx);
                setActiveStep(0);
                setPlaying(true);
              }}
            >
              <span className="mono">0{idx + 1}</span>
              <span>{s.prompt}</span>
            </button>
          ))}
        </div>

        <div className="xero-conduit" aria-hidden="true">
          <div className="xero-conduit-fill" style={{ width: `${((activeStep + 1) / ARCH_NODES.length) * 100}%` }} />
        </div>

        <div className="xero-pipeline" role="group" aria-label="Planned OS architecture layers">
          {ARCH_NODES.map((n, idx) => {
            const isCurrent = idx === activeStep;
            const isPassed = idx < activeStep;
            return (
              <button
                key={n.id}
                type="button"
                className={`xero-node${isCurrent ? " is-active" : ""}${isPassed ? " is-passed" : ""}`}
                aria-pressed={isCurrent}
                data-cursor="Inspect"
                onClick={() => {
                  setPlaying(false);
                  setActiveStep(idx);
                }}
              >
                <span className="mono xero-node-step">{String(idx + 1).padStart(2, "0")}</span>
                <strong>{n.label}</strong>
                <small className="mono">{n.layer}</small>
              </button>
            );
          })}
        </div>

        <div className="xero-inspector" aria-live="polite">
          <div>
            <span className="mono xero-insp-kicker">
              LAYER {String(activeStep + 1).padStart(2, "0")} / 0{ARCH_NODES.length} · {node.label}
            </span>
            <p className="xero-insp-trace">{sample.outputs[activeStep]}</p>
          </div>
          <div className="xero-insp-meta">
            <span className="mono">{node.layer}</span>
            <p>{node.boundary}</p>
          </div>
        </div>
      </div>

      <div className="xero-pillars reveal">
        {osPlan.map(([name, detail]) => (
          <div key={name} className="xero-pillar">
            <h3 className="mono">{name}</h3>
            <p>{detail}</p>
          </div>
        ))}
      </div>

      <p className="exhibit-limit xero-honest">
        {xeroOS.limitationNote} Distinct from the{" "}
        <Link href="/work/xero" className="pv-link">XERO desktop companion prototype</Link>.
      </p>
    </section>
  );
}
