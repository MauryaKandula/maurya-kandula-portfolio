"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { clusteringSweepData, digitCvLeaderboard } from "@/content";
import { usePortfolioMode } from "./ModeContext";
import { useVisibleTick } from "./previews/PreviewModulesA";
import { CustomerSegPreview, DriveSafePreview } from "./previews/PreviewModulesB";

function NeuralForwardLab() {
  const [x1, setX1] = useState(0.75);
  const [x2, setX2] = useState(-0.35);
  const [wScale, setWScale] = useState(1.2);
  const relu = (v: number) => Math.max(0, v);
  const h1 = relu((x1 * 0.9 - x2 * 0.6) * wScale);
  const h2 = relu((-x1 * 0.4 + x2 * 1.1) * wScale + 0.2);
  const h3 = relu((x1 * 0.5 + x2 * 0.8) * wScale - 0.1);
  const logit = h1 * 1.1 - h2 * 0.7 + h3 * 0.85 - 0.4;
  const prob = 1 / (1 + Math.exp(-logit));

  return (
    <article id="neural" className="lab-card">
      <div className="exhibit-meta">
        <span className="status-pill">Educational Simulation</span>
        <span className="mono muted-tag">MLP Forward Pass</span>
      </div>
      <h2>1. Neural Network Forward Pass</h2>
      <p>Adjust normalized inputs and weight gain to watch hidden ReLU activations and output sigmoid probability propagate live.</p>
      <svg viewBox="0 0 360 150" className="lab-svg" aria-label="2-3-1 neural network activation graph">
        <line x1="65" y1="45" x2="180" y2="30" stroke="#008CFF" strokeOpacity={0.25 + h1 * 0.4} strokeWidth="1.8" />
        <line x1="65" y1="45" x2="180" y2="75" stroke="#008CFF" strokeOpacity={0.25 + h2 * 0.4} strokeWidth="1.8" />
        <line x1="65" y1="45" x2="180" y2="120" stroke="#008CFF" strokeOpacity={0.25 + h3 * 0.4} strokeWidth="1.8" />
        <line x1="65" y1="105" x2="180" y2="30" stroke="#00E5FF" strokeOpacity={0.25 + h1 * 0.4} strokeWidth="1.8" />
        <line x1="65" y1="105" x2="180" y2="75" stroke="#00E5FF" strokeOpacity={0.25 + h2 * 0.4} strokeWidth="1.8" />
        <line x1="65" y1="105" x2="180" y2="120" stroke="#00E5FF" strokeOpacity={0.25 + h3 * 0.4} strokeWidth="1.8" />
        <line x1="180" y1="30" x2="295" y2="75" stroke="#BAF3FF" strokeOpacity={0.2 + prob * 0.7} strokeWidth="2.2" />
        <line x1="180" y1="75" x2="295" y2="75" stroke="#BAF3FF" strokeOpacity={0.2 + prob * 0.7} strokeWidth="2.2" />
        <line x1="180" y1="120" x2="295" y2="75" stroke="#BAF3FF" strokeOpacity={0.2 + prob * 0.7} strokeWidth="2.2" />

        <circle cx="65" cy="45" r="15" fill="#0A1124" stroke="#00E5FF" />
        <text x="65" y="49" textAnchor="middle" fill="#EEF0FF" fontSize="9.5" fontFamily="monospace">{x1.toFixed(1)}</text>
        <circle cx="65" cy="105" r="15" fill="#0A1124" stroke="#00E5FF" />
        <text x="65" y="109" textAnchor="middle" fill="#EEF0FF" fontSize="9.5" fontFamily="monospace">{x2.toFixed(1)}</text>

        {[
          { y: 30, v: h1 },
          { y: 75, v: h2 },
          { y: 120, v: h3 },
        ].map((n, i) => (
          <g key={i}>
            <circle cx="180" cy={n.y} r="15" fill={`rgba(0,140,255,${Math.min(0.85, n.v * 0.5)})`} stroke="#008CFF" />
            <text x="180" y={n.y + 3.5} textAnchor="middle" fill="#EEF0FF" fontSize="9" fontFamily="monospace">{n.v.toFixed(2)}</text>
          </g>
        ))}

        <circle cx="295" cy="75" r="20" fill={`rgba(0,229,255,${0.15 + prob * 0.55})`} stroke="#00E5FF" strokeWidth="2" />
        <text x="295" y="79" textAnchor="middle" fill="#EEF0FF" fontSize="10" fontFamily="monospace">{(prob * 100).toFixed(0)}%</text>
      </svg>
      <div className="lab-controls">
        <label><span>Input x₁ ({x1.toFixed(2)})</span><input type="range" min="-1" max="1" step="0.05" value={x1} onChange={(e) => setX1(Number(e.target.value))} /></label>
        <label><span>Input x₂ ({x2.toFixed(2)})</span><input type="range" min="-1" max="1" step="0.05" value={x2} onChange={(e) => setX2(Number(e.target.value))} /></label>
        <label><span>Weight Gain ({wScale.toFixed(2)})</span><input type="range" min="0.4" max="2" step="0.05" value={wScale} onChange={(e) => setWScale(Number(e.target.value))} /></label>
      </div>
    </article>
  );
}

function FluidCurlLab({ animate }: { animate: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0.5, y: 0.5, active: false });
  const [curlGain, setCurlGain] = useState(1.2);
  const particlesRef = useRef(
    Array.from({ length: 85 }, (_, i) => ({
      x: ((i * 73) % 340) + 10,
      y: ((i * 41) % 130) + 10,
    })),
  );

  const hostRef = useVisibleTick(animate, (dt, t) => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = c.width;
    const h = c.height;
    ctx.fillStyle = "rgba(4, 10, 26, 0.2)";
    ctx.fillRect(0, 0, w, h);

    for (const p of particlesRef.current) {
      const nx = p.x / w;
      const ny = p.y / h;
      let vx = Math.cos(ny * 6.2 + t * 0.4) * 32 * curlGain;
      let vy = Math.sin(nx * 6.2 - t * 0.35) * 32 * curlGain;
      if (pointer.current.active) {
        const dx = nx - pointer.current.x;
        const dy = ny - pointer.current.y;
        const d2 = dx * dx + dy * dy + 0.015;
        vx += (-dy / d2) * 3.8;
        vy += (dx / d2) * 3.8;
      }
      p.x = (p.x + vx * dt + w) % w;
      p.y = (p.y + vy * dt + h) % h;
      ctx.fillStyle = "#00E5FF";
      ctx.fillRect(p.x, p.y, 2.2, 2.2);
    }
  });

  return (
    <article id="fluid" ref={hostRef} className="lab-card">
      <div className="exhibit-meta">
        <span className="status-pill">Educational Simulation</span>
        <span className="mono muted-tag">Stream-Function Curl Field</span>
      </div>
      <h2>3. 2D Fluid Advection & Curl Field</h2>
      <p>Lightweight 2D particle curl sandbox sharing the unified clock; sweep across the canvas to inject local vortex swirl.</p>
      <canvas
        ref={canvasRef}
        width={360}
        height={150}
        className="pv-canvas"
        aria-label="Interactive curl-field fluid simulation"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          pointer.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, active: true };
        }}
        onPointerLeave={() => { pointer.current.active = false; }}
      />
      <div className="lab-controls">
        <label><span>Vortex Curl Gain ({curlGain.toFixed(1)}x)</span><input type="range" min="0.4" max="2.4" step="0.1" value={curlGain} onChange={(e) => setCurlGain(Number(e.target.value))} /></label>
      </div>
    </article>
  );
}

function Sha256GroupingLab() {
  const [samples, setSamples] = useState([
    { name: "alpha.txt", payload: "maurya-zero-duplicate-check", size: 27 },
    { name: "alpha_copy.txt", payload: "maurya-zero-duplicate-check", size: 27 },
    { name: "beta.txt", payload: "maurya-zero-unique-payload", size: 26 },
    { name: "gamma.txt", payload: "maurya-zero-other-content27", size: 27 },
  ]);
  const [digests, setDigests] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    (async () => {
      const out: Record<string, string> = {};
      const bySize = new Map<number, typeof samples>();
      for (const s of samples) {
        const list = bySize.get(s.payload.length) ?? [];
        list.push(s);
        bySize.set(s.payload.length, list);
      }
      for (const s of samples) {
        const group = bySize.get(s.payload.length) ?? [];
        if (group.length < 2) {
          out[s.name] = "Skipped (unique byte length)";
          continue;
        }
        const buf = new TextEncoder().encode(s.payload);
        const hashBuf = await crypto.subtle.digest("SHA-256", buf);
        const hex = Array.from(new Uint8Array(hashBuf))
          .slice(0, 6)
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
        out[s.name] = `${hex}…`;
      }
      if (active) setDigests(out);
    })();
    return () => {
      active = false;
    };
  }, [samples]);

  return (
    <article id="sha256" className="lab-card">
      <div className="exhibit-meta">
        <span className="status-pill">Live Web Crypto</span>
        <span className="mono muted-tag">DuplicateCleaner Algorithm</span>
      </div>
      <h2>4. SHA-256 Size-Prefiltered Grouping</h2>
      <p>Files with unique byte counts skip hashing entirely; size collisions compute real browser SHA-256 digests to separate true duplicates.</p>
      <ul className="pv-file-list">
        {samples.map((s, idx) => (
          <li key={s.name} className={s.name.startsWith("alpha") ? "is-dup" : ""}>
            <span>{s.name}</span>
            <span className="mono">{s.payload.length} B</span>
            <span className="mono">{digests[s.name] ?? "..."}</span>
            {idx === 3 && (
              <button
                type="button"
                className="pv-mini-btn"
                onClick={() =>
                  setSamples((prev) =>
                    prev.map((item, i) =>
                      i === 3
                        ? { ...item, payload: item.payload === "maurya-zero-duplicate-check" ? "maurya-zero-other-content27" : "maurya-zero-duplicate-check" }
                        : item,
                    ),
                  )
                }
              >
                Toggle collision
              </button>
            )}
          </li>
        ))}
      </ul>
    </article>
  );
}

function WebSocketSyncLab() {
  const [rttMs, setRttMs] = useState(42);
  const [seq, setSeq] = useState(1);
  const [log, setLog] = useState<string[]>(["[Room FleetIoRoom] tick #1 · authoritative state synced"]);

  const dispatchInput = (cmd: string) => {
    const next = seq + 1;
    setSeq(next);
    setLog((prev) => [
      `[Client → Colyseus] seq=${next} ${cmd} (simulated RTT ${rttMs}ms) → StatePatch`,
      ...prev.slice(0, 3),
    ]);
  };

  return (
    <article id="ws" className="lab-card">
      <div className="exhibit-meta">
        <span className="status-pill">Educational Simulation</span>
        <span className="mono muted-tag">RYFT.io Colyseus Pattern</span>
      </div>
      <h2>5. WebSocket Authoritative State Sync</h2>
      <p>Simulates client input packets flowing to an authoritative Colyseus room (`FleetIoRoom`) and returning delta patches.</p>
      <div className="pv-chips">
        <button type="button" onClick={() => dispatchInput("THRUST(0.9)")}>Send Thrust</button>
        <button type="button" onClick={() => dispatchInput("FIRE_CANNON")}>Fire Cannon</button>
        <button type="button" onClick={() => dispatchInput("LOCK_MISSILE")}>Homing Salvo</button>
      </div>
      <div className="lab-controls">
        <label><span>Simulated RTT ({rttMs} ms)</span><input type="range" min="12" max="180" value={rttMs} onChange={(e) => setRttMs(Number(e.target.value))} /></label>
      </div>
      <ul className="ws-log mono">
        {log.map((l, i) => <li key={i}>{l}</li>)}
      </ul>
    </article>
  );
}

function DigitMatrixLab() {
  const [selectedDigit, setSelectedDigit] = useState(8);
  return (
    <article id="ml" className="lab-card">
      <div className="exhibit-meta">
        <span className="status-pill">Genuine UCI Data</span>
        <span className="mono muted-tag">97.11% Writer-Separated Test</span>
      </div>
      <h2>6. ML Digit Benchmark (5 Classifiers)</h2>
      <p>Real 5-fold stratified CV Macro F1 scores on UCI Optical Digits (3,823 train) and held-out Calibrated RBF SVM generalization (1,797 test).</p>
      <div className="pv-bars">
        {digitCvLeaderboard.map((r) => (
          <div key={r.model} className="pv-metric-row">
            <span className="pv-metric-name">{r.model}</span>
            <div className="pv-meter"><span style={{ width: `${(r.cvMacroF1 * 100).toFixed(1)}%` }} /></div>
            <span className="mono">{(r.cvMacroF1 * 100).toFixed(2)}%</span>
          </div>
        ))}
      </div>
      <div className="pv-chips">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <button key={d} type="button" className={selectedDigit === d ? "is-on" : ""} onClick={() => setSelectedDigit(d)}>
            Digit {d}
          </button>
        ))}
      </div>
      <p className="pv-caption">
        Selected class {selectedDigit}: Official test set support ~180 writer-separated samples/class; overall Balanced Accuracy 97.09%, Macro F1 97.10%, Log Loss 0.3183.
      </p>
    </article>
  );
}

function DesktopIpcLab() {
  const [layer, setLayer] = useState<"PyQt6 WAL" | "Electron IPC" | "Express Proxy">("PyQt6 WAL");
  return (
    <article id="ipc" className="lab-card">
      <div className="exhibit-meta">
        <span className="status-pill">Architectural Diagram</span>
        <span className="mono muted-tag">CyberNotes · Angel X · XERO</span>
      </div>
      <h2>8. Desktop Application Architecture</h2>
      <p>Compare local-first persistence, audio sidecar IPC, and server-side key isolation patterns across the three desktop systems.</p>
      <div className="pv-chips">
        {(["PyQt6 WAL", "Electron IPC", "Express Proxy"] as const).map((m) => (
          <button key={m} type="button" className={layer === m ? "is-on" : ""} onClick={() => setLayer(m)}>
            {m}
          </button>
        ))}
      </div>
      <div className="pv-caption-box">
        {layer === "PyQt6 WAL" && "CyberNotes v2.1.0: DWM startSystemMove windowing writes rich text + ink strokes atomically to SQLite WAL."}
        {layer === "Electron IPC" && "Angel X v1.0.0: 75px frameless BrowserWindow captures PCM AudioWorklet buffers and dispatches to local whisper.cpp sidecar."}
        {layer === "Express Proxy" && "XERO: Dynamic Island + BroadcastChannel Studio keep GEMINI_API_KEY strictly on Express server.ts while supporting offline fallback."}
      </div>
    </article>
  );
}

export default function LabView() {
  const { immersive, reduced } = usePortfolioMode();
  const animate = immersive && !reduced;

  return (
    <main className="page-main">
      <section className="page-hero">
        <p className="eyebrow">Engineering Lab · 8 Interactive Modules</p>
        <h1>Interactive Systems & Algorithms Lab</h1>
        <p className="banner-note">
          <strong>Educational & Architectural Simulations:</strong> Interactive client-side demonstrations paired with genuine
          UCI benchmark numbers ({clusteringSweepData.length} clustering configs, 5 digit classifiers). Animated modules
          pause automatically when scrolled offscreen or when Engineer Mode / Reduced Motion is active.
        </p>
      </section>

      <nav aria-label="Explore the lab" className="lab-paths">
        <Link href="#neural">01 Inference</Link>
        <Link href="#landmarks">02 Vision</Link>
        <Link href="#fluid">03 Flow</Link>
        <Link href="#sha256">04 Hashing</Link>
        <Link href="#ws">05 Sync</Link>
        <Link href="#ml">06 Digits</Link>
        <Link href="#clustering">07 Clusters</Link>
        <Link href="#ipc">08 IPC</Link>
        <Link href="/#frontier">Future Systems ↗</Link>
      </nav>
      <section className="lab-grid">
        <NeuralForwardLab />
        <article id="landmarks" className="lab-card">
          <div className="exhibit-meta">
            <span className="status-pill">Educational Simulation</span>
            <span className="mono muted-tag">Drive Safe AI Geometry</span>
          </div>
          <h2>2. Computer Vision Landmarks (EAR / MAR / Yaw)</h2>
          <p>Interactively adjust Eye Aspect Ratio, Mouth Aspect Ratio, and head yaw to trigger calibrated episode thresholds.</p>
          <DriveSafePreview />
        </article>
        <FluidCurlLab animate={animate} />
        <Sha256GroupingLab />
        <WebSocketSyncLab />
        <DigitMatrixLab />
        <article id="clustering" className="lab-card">
          <div className="exhibit-meta">
            <span className="status-pill">Genuine UCI Data</span>
            <span className="mono muted-tag">n=440 · k=2..8</span>
          </div>
          <h2>7. Clustering & Stability Comparison</h2>
          <p>Compare K-Means and Gaussian Mixture scores across k=2..8 using real UCI Wholesale Customer metrics.</p>
          <CustomerSegPreview />
        </article>
        <DesktopIpcLab />
      </section>
      <section className="case-section">
        <h2>From simulation to implementation</h2>
        <nav className="lab-paths" aria-label="Related project implementations">
          {[["Landmarks", "drive-safe-ai"], ["Hashing", "duplicate-cleaner"], ["Network sync", "ryft-io"], ["Inference and digits", "digit-recognition"], ["Clustering", "customer-segmentation"], ["Desktop IPC", "angel-x"]].map(([name, slug]) =>
            <Link key={slug} href={"/work/" + slug}>{name} ↗</Link>)}
        </nav>
      </section>
    </main>
  );
}
