"use client";
import { useEffect, useRef, useState } from "react";
import { onTick } from "@/engine/clock";

/** Shared visibility hook: pauses animated previews when scrolled offscreen or in Engineer/reduced-motion modes. */
export function useVisibleTick(active: boolean, fn: (dt: number, t: number) => void) {
  const ref = useRef<HTMLDivElement>(null);
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  }, [fn]);

  useEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    let visible = false;
    let off: (() => void) | null = null;
    const io = new IntersectionObserver(
      (entries) => {
        const next = entries[0]?.isIntersecting ?? false;
        if (next && !visible) {
          visible = true;
          off = onTick((dt, t) => fnRef.current(dt, t), 40);
        } else if (!next && visible) {
          visible = false;
          off?.();
          off = null;
        }
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      off?.();
    };
  }, [active]);

  return ref;
}

export function XeroPreview({ animate }: { animate: boolean }) {
  const [emotion, setEmotion] = useState<"Focused" | "Listening" | "Thinking" | "Happy">("Listening");
  const [tab, setTab] = useState<"Island" | "Voice" | "Routing">("Island");
  const [route, setRoute] = useState<"Auto" | "Offline" | "Local LLM" | "Gemini Live">("Auto");
  const barsRef = useRef<HTMLDivElement>(null);

  const hostRef = useVisibleTick(animate && tab === "Voice", (_dt, t) => {
    const container = barsRef.current;
    if (!container) return;
    const kids = container.children;
    for (let i = 0; i < kids.length; i++) {
      const h = 22 + Math.sin(t * 3.1 + i * 0.75) * 18 + Math.cos(t * 1.9 - i * 0.5) * 12;
      (kids[i] as HTMLElement).style.height = `${Math.max(12, Math.min(54, h)).toFixed(1)}%`;
    }
  });

  return (
    <div ref={hostRef} className="pv-shell">
      <div className="pv-bar">
        <span className="pv-tag">OLED DYNAMIC ISLAND · XERO</span>
        <div className="pv-tabs" role="tablist" aria-label="XERO preview views">
          {(["Island", "Voice", "Routing"] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? "is-on" : ""} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === "Island" && (
        <div className="pv-xero-island">
          <div className="pv-island-pill">
            <svg width="78" height="28" viewBox="0 0 78 28" aria-label={`XERO face expression: ${emotion}`}>
              <rect x="1" y="1" width="76" height="26" rx="13" fill="#020617" stroke="rgba(0,229,255,0.45)" />
              {emotion === "Happy" ? (
                <>
                  <path d="M22 15 Q26 10 30 15" stroke="#00E5FF" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                  <path d="M48 15 Q52 10 56 15" stroke="#00E5FF" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                </>
              ) : emotion === "Thinking" ? (
                <>
                  <rect x="21" y="12" width="10" height="3.5" rx="1.7" fill="#00E5FF" />
                  <circle cx="53" cy="13.5" r="4" fill="#008CFF" />
                </>
              ) : (
                <>
                  <rect x="22" y={emotion === "Listening" ? 9 : 11} width="8" height={emotion === "Listening" ? 10 : 6} rx="4" fill="#00E5FF" />
                  <rect x="48" y={emotion === "Listening" ? 9 : 11} width="8" height={emotion === "Listening" ? 10 : 6} rx="4" fill="#00E5FF" />
                </>
              )}
            </svg>
            <div className="pv-island-copy">
              <strong>{emotion}</strong>
              <span>16-Emotion State Machine · BroadcastChannel Sync</span>
            </div>
          </div>
          <div className="pv-chips">
            {(["Focused", "Listening", "Thinking", "Happy"] as const).map((e) => (
              <button key={e} type="button" className={emotion === e ? "is-on" : ""} onClick={() => setEmotion(e)}>
                {e}
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === "Voice" && (
        <div className="pv-voice-box">
          <div ref={barsRef} className="pv-wave" aria-label="Simulated 16kHz PCM waveform">
            {Array.from({ length: 18 }).map((_, i) => (
              <span key={i} style={{ height: `${28 + ((i * 19) % 24)}%` }} />
            ))}
          </div>
          <p className="pv-caption">16kHz AudioWorklet capture · ScriptProcessor fallback · Barge-in flush ready</p>
        </div>
      )}

      {tab === "Routing" && (
        <div className="pv-route-box">
          <div className="pv-chips">
            {(["Auto", "Offline", "Local LLM", "Gemini Live"] as const).map((r) => (
              <button key={r} type="button" className={route === r ? "is-on" : ""} onClick={() => setRoute(r)}>
                {r}
              </button>
            ))}
          </div>
          <p className="pv-caption">
            {route === "Offline" && "Offline Core: timers, reminders, arithmetic, ambient synth — zero network calls."}
            {route === "Local LLM" && "Proxies Ollama (:11434) or LM Studio (:1234/v1) with localhost fallback."}
            {route === "Gemini Live" && "Server-side Express SSE & full-duplex Live audio — API key stays out of browser JS."}
            {route === "Auto" && "Smart router: checks server key & local LLM availability, falling back smoothly to Offline Core."}
          </p>
        </div>
      )}
    </div>
  );
}

export function CyberNotesPreview() {
  const [theme, setTheme] = useState<"cyan" | "blue" | "violet">("cyan");
  const [strokes, setStrokes] = useState<string[]>(["M 20 34 Q 55 12 96 36 T 170 28"]);
  const [drawing, setDrawing] = useState(false);
  const [cur, setCur] = useState("");
  const accent = theme === "cyan" ? "#00E5FF" : theme === "blue" ? "#008CFF" : "#8B80FF";

  const pointOf = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (((e.clientX - r.left) / r.width) * 240).toFixed(1);
    const y = (((e.clientY - r.top) / r.height) * 70).toFixed(1);
    return `${x} ${y}`;
  };

  return (
    <div className="pv-shell">
      <div className="pv-bar">
        <span className="pv-tag">PYQT6 STICKY CANVAS · v2.1.0</span>
        <div className="pv-tabs">
          {(["cyan", "blue", "violet"] as const).map((c) => (
            <button key={c} type="button" className={theme === c ? "is-on" : ""} onClick={() => setTheme(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="pv-notes-stack">
        <div className="pv-note pv-note-back" aria-hidden="true">
          <span className="pv-note-title">SQLite WAL · Trash Restore</span>
          <p>Soft-deleted notes remain recoverable across restarts.</p>
        </div>
        <div className="pv-note pv-note-front" style={{ borderColor: accent }}>
          <div className="pv-note-head">
            <span>Architecture Sprint</span>
            <span className="mono">#release</span>
          </div>
          <p className="pv-note-body">
            Native <span style={{ color: accent }}>startSystemMove</span> 8-edge resize · clickable{" "}
            <span className="pv-link">github.com/MauryaKandula/cyber-notes</span>
          </p>
          <svg
            viewBox="0 0 240 70"
            className="pv-ink-pad"
            aria-label="Interactive freehand ink scratchpad"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDrawing(true);
              setCur(`M ${pointOf(e)}`);
            }}
            onPointerMove={(e) => {
              if (!drawing) return;
              setCur((prev) => `${prev} L ${pointOf(e)}`);
            }}
            onPointerUp={() => {
              if (cur) setStrokes((s) => [...s.slice(-4), cur]);
              setDrawing(false);
              setCur("");
            }}
          >
            {strokes.map((d, i) => (
              <path key={i} d={d} stroke={accent} strokeWidth="2.2" fill="none" strokeLinecap="round" />
            ))}
            {cur && <path d={cur} stroke="#EEF0FF" strokeWidth="2.2" fill="none" strokeLinecap="round" />}
          </svg>
          <div className="pv-note-foot">
            <span>Drag inside pad to sketch ink</span>
            <button type="button" onClick={() => setStrokes([])}>Clear ink</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const TOOLFORGE_TOOLS = [
  { id: "RepoLens", route: "/repolens", input: "Local manifest upload", output: "Folder map & setup guide (no GitHub crawl)" },
  { id: "InterviewLab", route: "/interview-lab", input: "DSA topic filter", output: "Structured drills & progress log" },
  { id: "PlacementForge", route: "/placement-forge", input: "Job description text", output: "Resume keyword coverage & copy" },
  { id: "PortfolioDeploy", route: "/portfolio-deploy", input: "Project selection", output: "Static GitHub Pages export ZIP" },
  { id: "FreelanceOS", route: "/freelance-os", input: "Client milestones", output: "Proposal & invoice draft" },
] as const;

export function ToolForgePreview() {
  const [active, setActive] = useState(0);
  const item = TOOLFORGE_TOOLS[active];

  return (
    <div className="pv-shell">
      <div className="pv-bar">
        <span className="pv-tag">DEVELOPMENT PREVIEW · 5 WORKFLOWS</span>
        <span className="pv-badge-muted">node:sqlite (:3005)</span>
      </div>
      <div className="pv-chips">
        {TOOLFORGE_TOOLS.map((t, i) => (
          <button key={t.id} type="button" className={active === i ? "is-on" : ""} onClick={() => setActive(i)}>
            {t.id}
          </button>
        ))}
      </div>
      <div className="pv-pipeline-row">
        <div className="pv-pipe-node">
          <small>Client Route</small>
          <strong>{item.route}</strong>
          <span>{item.input}</span>
        </div>
        <span className="pv-arrow" aria-hidden="true">→</span>
        <div className="pv-pipe-node">
          <small>Express + SQLite</small>
          <strong>REST + Vitest</strong>
          <span>{item.output}</span>
        </div>
      </div>
      <p className="pv-caption">Razorpay signature scaffolding exists server-side; live checkout & creator payouts are inactive.</p>
    </div>
  );
}

export function DeepGuardPreview() {
  const [gradCam, setGradCam] = useState(true);
  const [sample, setSample] = useState<"Portrait" | "Video Frame">("Portrait");

  return (
    <div className="pv-shell">
      <div className="pv-bar">
        <span className="pv-tag">YUNET + EFFICIENTNETB0 PILOT</span>
        <div className="pv-tabs">
          {(["Portrait", "Video Frame"] as const).map((s) => (
            <button key={s} type="button" className={sample === s ? "is-on" : ""} onClick={() => setSample(s)}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="pv-cv-grid">
        <svg viewBox="0 0 180 120" className="pv-cv-svg" aria-label="Synthetic face detection and Grad-CAM overlay">
          <rect x="4" y="4" width="172" height="112" rx="8" fill="#050b1c" stroke="#24304d" />
          <ellipse cx="90" cy="60" rx="28" ry="36" fill="none" stroke="#a5aac2" strokeWidth="1.3" />
          <circle cx="79" cy="52" r="2.5" fill="#baf3ff" />
          <circle cx="101" cy="52" r="2.5" fill="#baf3ff" />
          <path d="M80 73 Q90 79 100 73" stroke="#baf3ff" strokeWidth="1.5" fill="none" />
          <rect x="52" y="18" width="76" height="84" rx="4" fill="none" stroke="#00E5FF" strokeDasharray="4 3" strokeWidth="1.4" />
          {gradCam && (
            <>
              <circle cx="80" cy="54" r="14" fill="rgba(0, 229, 255, 0.25)" />
              <circle cx="96" cy="72" r="16" fill="rgba(0, 140, 255, 0.26)" />
            </>
          )}
          <text x="12" y="18" fill="#00E5FF" fontSize="8" fontFamily="monospace">YuNet Crop</text>
        </svg>
        <div className="pv-cv-meta">
          <button type="button" className={`pv-toggle ${gradCam ? "is-on" : ""}`} onClick={() => setGradCam((v) => !v)}>
            Grad-CAM Overlay: {gradCam ? "ON" : "OFF"}
          </button>
          <div className="pv-stat-line"><span>Mode</span><strong>{sample}</strong></div>
          <div className="pv-stat-line"><span>Pilot Crop Acc.</span><strong>70% (n=50 test)</strong></div>
          <p className="pv-caption">Experimental prototype on 256 Kaggle portraits; not real-world forensic proof.</p>
        </div>
      </div>
    </div>
  );
}
