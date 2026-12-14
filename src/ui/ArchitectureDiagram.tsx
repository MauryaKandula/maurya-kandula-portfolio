"use client";
import { useState } from "react";
import type { ArchEdge, ArchNode } from "@/content";

/** Semantic SVG architecture diagram rendered directly from verified code architecture nodes. */
export default function ArchitectureDiagram({
  nodes,
  edges,
  title,
}: {
  nodes: ArchNode[];
  edges: ArchEdge[];
  title: string;
}) {
  const [selected, select] = useState("");
  const connected = edges.filter(e => e.from === selected || e.to === selected);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const maxX = Math.max(...nodes.map((n) => n.x + (n.w ?? 175))) + 30;
  const maxY = Math.max(...nodes.map((n) => n.y + 72)) + 30;

  return (
    <div className="arch-inspector">
      <div className="pv-chips" aria-label="Trace a component">
        <button type="button" aria-pressed={!selected} onClick={() => select("")}>All paths</button>
        {nodes.map(n => <button key={n.id} type="button" aria-pressed={selected === n.id}
          onClick={() => select(n.id)}>{n.label}</button>)}
      </div>
      <div className="arch-wrap">
      <svg
        viewBox={`0 0 ${maxX} ${maxY}`}
        className="arch-svg"
        role="img"
        aria-label={`${title} system architecture diagram`}
      >
        <defs>
          <marker id="arch-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#00E5FF" />
          </marker>
        </defs>

        {edges.map((e, i) => {
          const a = byId.get(e.from);
          const b = byId.get(e.to);
          if (!a || !b) return null;
          const aw = a.w ?? 175;
          const bw = b.w ?? 175;
          const x1 = a.x + aw / 2;
          const y1 = a.y + 34;
          const x2 = b.x + bw / 2;
          const y2 = b.y + 34;
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          return (
            <g key={i} opacity={!selected || connected.includes(e) ? 1 : 0.16}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgba(0, 229, 255, 0.48)"
                strokeWidth="1.6"
                markerEnd="url(#arch-arrow)"
              />
              {e.label && (
                <text x={mx} y={my - 6} textAnchor="middle" fill="#BAF3FF" fontSize="10" fontFamily="monospace">
                  {e.label}
                </text>
              )}
            </g>
          );
        })}

        {nodes.map((n) => {
          const w = n.w ?? 175;
          const stroke =
            n.accent === "cyan" ? "#00E5FF" : n.accent === "blue" ? "#008CFF" : "rgba(186,243,255,0.32)";
          return (
            <g key={n.id} onClick={() => select(selected === n.id ? "" : n.id)}
              opacity={!selected || selected === n.id || connected.some(e => e.from === n.id || e.to === n.id) ? 1 : 0.35}
              transform={`translate(${n.x}, ${n.y})`}>
              <rect width={w} height="68" rx="12" fill={selected === n.id ? "#104574" : "#081024"} stroke={stroke} strokeWidth="1.5" />
              <text x={w / 2} y="29" textAnchor="middle" fill="#EEF0FF" fontSize="12.5" fontWeight="600">
                {n.label}
              </text>
              <text x={w / 2} y="48" textAnchor="middle" fill="#A5AAC2" fontSize="10" fontFamily="monospace">
                {n.sublabel}
              </text>
            </g>
          );
        })}
      </svg>
      </div>
      <div className="trace" aria-live="polite">
        {selected ? <>
          <strong>{byId.get(selected)?.label} · {byId.get(selected)?.sublabel}</strong>
          {connected.map((e, i) => <p key={i}>{byId.get(e.from)?.label} → {byId.get(e.to)?.label} {e.label && " · " + e.label}</p>)}
        </> : "Choose a component to trace its inputs and outputs."}
      </div>
    </div>
  );
}
