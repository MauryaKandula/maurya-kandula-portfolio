"use client";
import { useRef, useState } from "react";
import { clusteringSweepData, digitCvLeaderboard } from "@/content";
import { useVisibleTick } from "./PreviewModulesA";

const FACTIONS = [
  { name: "Vanguard Synapse", color: "#00E5FF", hull: "Interceptor · Twin Cannon" },
  { name: "Nexus Protocol", color: "#008CFF", hull: "Aegis Frame · Homing Salvo" },
  { name: "Xeno-Helix", color: "#7C6BFF", hull: "Stealth Vector · Pulse Array" },
] as const;

export function RyftPreview({ animate }: { animate: boolean }) {
  const [faction, setFaction] = useState(0);
  const [weapon, setWeapon] = useState<"Cannon" | "Homing Missile">("Cannon");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const hostRef = useVisibleTick(true, (_dt, t) => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = c.width;
    const h = c.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#040919";
    ctx.fillRect(0, 0, w, h);

    // Subtle sector grid
    ctx.strokeStyle = "rgba(0, 140, 255, 0.12)";
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 20; y < h; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    const phase = animate ? t * 0.65 : 0.7;
    const sx = w * 0.42 + Math.cos(phase) * 14;
    const sy = h * 0.52 + Math.sin(phase * 1.4) * 9;
    const col = FACTIONS[faction].color;

    // Procedural vector ship
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(Math.sin(phase) * 0.14);
    ctx.strokeStyle = col;
    ctx.fillStyle = "rgba(10, 17, 36, 0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-14, -13);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-14, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Projectile arcs
    ctx.fillStyle = col;
    for (let i = 0; i < 3; i++) {
      const px = sx + 28 + ((phase * 90 + i * 52) % (w - sx - 20));
      const py = weapon === "Homing Missile" ? sy + Math.sin((px - sx) * 0.06) * 12 : sy;
      ctx.beginPath();
      ctx.arc(px, py, weapon === "Homing Missile" ? 3 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  return (
    <div ref={hostRef} className="pv-shell">
      <div className="pv-bar">
        <span className="pv-tag">COLYSEUS ARENA · PROCEDURAL RIG</span>
        <div className="pv-tabs">
          {(["Cannon", "Homing Missile"] as const).map((w) => (
            <button key={w} type="button" className={weapon === w ? "is-on" : ""} onClick={() => setWeapon(w)}>
              {w}
            </button>
          ))}
        </div>
      </div>
      <canvas ref={canvasRef} width={360} height={116} className="pv-canvas" aria-label="Procedural RYFT.io spacecraft arena preview" />
      <div className="pv-chips">
        {FACTIONS.map((f, i) => (
          <button key={f.name} type="button" className={faction === i ? "is-on" : ""} onClick={() => setFaction(i)}>
            {f.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export function DriveSafePreview() {
  const [ear, setEar] = useState(0.29);
  const [mar, setMar] = useState(0.24);
  const [yaw, setYaw] = useState(4);
  const alertState = ear < 0.21 || mar > 0.56 ? "DROWSY ALERT" : Math.abs(yaw) > 22 ? "HEAD TURN CAUTION" : "NOMINAL";

  return (
    <div className="pv-shell">
      <div className="pv-bar">
        <span className="pv-tag">MEDIAPIPE LANDMARK LAB</span>
        <span className={`pv-status ${alertState !== "NOMINAL" ? "is-warn" : ""}`}>{alertState}</span>
      </div>
      <div className="pv-cv-grid">
        <svg viewBox="0 0 160 112" className="pv-cv-svg" aria-label="Synthetic facial landmark contour">
          <rect x="4" y="4" width="152" height="104" rx="8" fill="#050b1c" stroke="#24304d" />
          <g transform={`translate(${yaw * 0.65}, 0)`}>
            <ellipse cx="80" cy="56" rx="26" ry="34" fill="none" stroke="#40465A" strokeWidth="1.2" />
            <ellipse cx="69" cy="48" rx="6.5" ry={Math.max(1, ear * 15)} fill="none" stroke="#00E5FF" strokeWidth="1.5" />
            <ellipse cx="91" cy="48" rx="6.5" ry={Math.max(1, ear * 15)} fill="none" stroke="#00E5FF" strokeWidth="1.5" />
            <ellipse cx="80" cy="73" rx="9" ry={Math.max(1.5, mar * 14)} fill="none" stroke="#BAF3FF" strokeWidth="1.5" />
          </g>
        </svg>
        <div className="pv-sliders">
          <label><span>EAR (Eye) {ear.toFixed(2)}</span><input type="range" min="0.12" max="0.36" step="0.01" value={ear} onChange={(e) => setEar(Number(e.target.value))} /></label>
          <label><span>MAR (Yawn) {mar.toFixed(2)}</span><input type="range" min="0.15" max="0.75" step="0.01" value={mar} onChange={(e) => setMar(Number(e.target.value))} /></label>
          <label><span>Yaw {yaw}°</span><input type="range" min="-35" max="35" step="1" value={yaw} onChange={(e) => setYaw(Number(e.target.value))} /></label>
        </div>
      </div>
    </div>
  );
}

export function ChocoTreatPreview() {
  const [size, setSize] = useState<6 | 12 | 24>(12);
  const [foil, setFoil] = useState("Antique Bronze");
  const foils: Record<string, string> = {
    "Antique Bronze": "#b0844f",
    "Emerald Green": "#2b8a62",
    "Regal Purple": "#7b52ab",
    "Sky Silver": "#8fbce0",
  };

  return (
    <div className="pv-shell">
      <div className="pv-bar">
        <span className="pv-tag">CUSTOM GIFT BOX CONFIGURATOR</span>
        <div className="pv-tabs">
          {([6, 12, 24] as const).map((n) => (
            <button key={n} type="button" className={size === n ? "is-on" : ""} onClick={() => setSize(n)}>
              {n} pcs
            </button>
          ))}
        </div>
      </div>
      <div className="pv-box-grid" style={{ gridTemplateColumns: `repeat(${size === 6 ? 3 : size === 12 ? 4 : 6}, 1fr)` }}>
        {Array.from({ length: size }).map((_, i) => (
          <span key={i} className="pv-praline" style={{ borderColor: foils[foil] }} />
        ))}
      </div>
      <div className="pv-chips">
        {Object.keys(foils).map((name) => (
          <button key={name} type="button" className={foil === name ? "is-on" : ""} onClick={() => setFoil(name)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

export function DuplicateCleanerPreview() {
  const [filterOn, setFilterOn] = useState(true);
  const files = [
    { name: "render_final.png", size: "2.4 MB", hash: "9f8e..12a", dup: true },
    { name: "render_final_copy.png", size: "2.4 MB", hash: "9f8e..12a", dup: true },
    { name: "notes_export.db", size: "612 KB", hash: "Skipped (unique size)", dup: false },
    { name: "dataset_batch.csv", size: "4.1 MB", hash: "3c1b..90e", dup: true },
    { name: "dataset_backup.csv", size: "4.1 MB", hash: "3c1b..90e", dup: true },
  ];

  return (
    <div className="pv-shell">
      <div className="pv-bar">
        <span className="pv-tag">SIZE PRE-FILTER + SHA-256</span>
        <button type="button" className={`pv-toggle ${filterOn ? "is-on" : ""}`} onClick={() => setFilterOn((v) => !v)}>
          Size Pre-Filter: {filterOn ? "ON" : "OFF"}
        </button>
      </div>
      <ul className="pv-file-list">
        {files.map((f) => (
          <li key={f.name} className={f.dup ? "is-dup" : ""}>
            <span>{f.name}</span>
            <span className="mono">{f.size}</span>
            <span className="mono">{filterOn ? f.hash : "Full SHA-256 read"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DigitRecognitionPreview() {
  return (
    <div className="pv-shell">
      <div className="pv-bar">
        <span className="pv-tag">UCI WRITER-SEPARATED CV LEADERBOARD</span>
        <span className="pv-badge-muted">Test Acc: 97.11%</span>
      </div>
      <div className="pv-bars">
        {digitCvLeaderboard.map((row) => (
          <div key={row.model} className="pv-metric-row">
            <span className="pv-metric-name">{row.model}</span>
            <div className="pv-meter"><span style={{ width: `${(row.cvMacroF1 * 100).toFixed(1)}%` }} /></div>
            <span className="mono">{(row.cvMacroF1 * 100).toFixed(2)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CustomerSegPreview() {
  const [algo, setAlgo] = useState<"K-Means" | "Gaussian Mixture">("K-Means");
  const rows = clusteringSweepData.filter((r) => r.algorithm === algo);
  const best = rows.reduce((a, b) => (b.silhouette > a.silhouette ? b : a), rows[0]);

  return (
    <div className="pv-shell">
      <div className="pv-bar">
        <span className="pv-tag">UCI WHOLESALE (n=440) · k=2..8</span>
        <div className="pv-tabs">
          {(["K-Means", "Gaussian Mixture"] as const).map((a) => (
            <button key={a} type="button" className={algo === a ? "is-on" : ""} onClick={() => setAlgo(a)}>
              {a === "K-Means" ? "K-Means" : "GMM"}
            </button>
          ))}
        </div>
      </div>
      <div className="pv-bars">
        {rows.map((r) => (
          <div key={r.k} className="pv-metric-row">
            <span className="pv-metric-name">k={r.k} (ARI {r.ari.toFixed(2)})</span>
            <div className="pv-meter"><span style={{ width: `${Math.min(100, r.silhouette * 280).toFixed(0)}%` }} /></div>
            <span className="mono">{r.silhouette.toFixed(4)}</span>
          </div>
        ))}
      </div>
      <p className="pv-caption">Best {algo}: k={best.k}, Silhouette {best.silhouette.toFixed(4)} (modest exploratory separation).</p>
    </div>
  );
}

export function AngelXPreview() {
  const [opacity, setOpacity] = useState(88);
  return (
    <div className="pv-shell">
      <div className="pv-bar">
        <span className="pv-tag">75PX ELECTRON PRODUCTIVITY HUD · v1.0.0</span>
        <span className="pv-badge-muted">whisper.cpp local STT</span>
      </div>
      <div className="pv-hud-bar" style={{ opacity: opacity / 100 }}>
        <span>ANGEL X</span>
        <span className="mono">BYOK Gateway · Accessibility Overlay · Live Transcript</span>
      </div>
      <label className="pv-single-slider">
        <span>HUD Opacity: {opacity}%</span>
        <input type="range" min="35" max="100" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} />
      </label>
    </div>
  );
}
