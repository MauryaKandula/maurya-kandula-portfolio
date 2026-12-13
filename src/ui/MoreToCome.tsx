"use client";
import { useRef } from "react";
import { identity } from "@/content";
import MagneticLink from "./MagneticLink";
import { usePortfolioMode } from "./ModeContext";
import { useVisibleTick } from "./previews/PreviewModulesA";

/**
 * Signature "More Projects in Development" interactive canvas:
 * partially formed liquid-metal object + procedural assembling particles + pointer-reactive morphing.
 * Driven exclusively by the shared gsap.ticker clock (useVisibleTick) and paused offscreen/in Engineer Mode.
 */
export default function MoreToCome() {
  const { immersive, reduced } = usePortfolioMode();
  const animate = immersive && !reduced;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0.5, y: 0.5, active: false });
  const particlesRef = useRef(
    Array.from({ length: 72 }, (_, i) => {
      const angle = (i / 72) * Math.PI * 2;
      const ring = 0.25 + ((i * 37) % 100) / 140;
      return {
        angle,
        ring,
        speed: 0.14 + ((i * 19) % 10) * 0.015,
        phase: (i * 0.618) % 1,
        size: i % 5 === 0 ? 2.4 : 1.5,
      };
    }),
  );

  const hostRef = useVisibleTick(true, (_dt, t) => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = c.width;
    const h = c.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const time = animate ? t * 0.42 : 1.1;

    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, w * 0.55);
    bg.addColorStop(0, "rgba(0, 140, 255, 0.16)");
    bg.addColorStop(0.55, "rgba(6, 15, 36, 0.92)");
    bg.addColorStop(1, "rgba(2, 6, 23, 1)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle engineering coordinate rings
    ctx.strokeStyle = "rgba(186, 243, 255, 0.07)";
    ctx.lineWidth = 1;
    for (const r of [48, 86, 124]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    const px = pointer.current.x * w;
    const py = pointer.current.y * h;

    // Partially formed morphing liquid-metal core (two overlapping chrome ribbons with open gap)
    for (let layer = 0; layer < 2; layer++) {
      const baseR = layer === 0 ? 64 : 46;
      const pts: [number, number][] = [];
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        // Leave an intentional unfinished arc so the object reads as actively forming
        const frac = i / steps;
        const a = frac * Math.PI * 1.62 + time * (layer === 0 ? 0.35 : -0.25) + layer * 1.2;
        const morph =
          Math.sin(a * 3 + time * 1.1) * 9 +
          Math.cos(a * 5 - time * 0.8) * 4.5;
        let x = cx + Math.cos(a) * (baseR + morph);
        let y = cy + Math.sin(a) * (baseR * 0.78 + morph * 0.8);

        if (pointer.current.active) {
          const dx = x - px;
          const dy = y - py;
          const dist = Math.hypot(dx, dy) + 1;
          const pull = Math.exp(-(dist * dist) / 4800) * 18;
          x += (dx / dist) * pull;
          y += (dy / dist) * pull;
        }
        pts.push([x, y]);
      }

      const grad = ctx.createLinearGradient(cx - baseR, cy - baseR, cx + baseR, cy + baseR);
      grad.addColorStop(0, layer === 0 ? "#BAF3FF" : "#00E5FF");
      grad.addColorStop(0.5, "#008CFF");
      grad.addColorStop(1, "rgba(0, 229, 255, 0.25)");

      ctx.strokeStyle = grad;
      ctx.lineWidth = layer === 0 ? 6.5 : 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();

      // Inner metallic highlight
      ctx.strokeStyle = "rgba(238, 240, 255, 0.55)";
      ctx.lineWidth = layer === 0 ? 1.4 : 0.9;
      ctx.stroke();
    }

    // Procedural particles gradually assembling toward the forming core
    for (const p of particlesRef.current) {
      const cycle = (p.phase + time * p.speed) % 1;
      const easeIn = 1 - Math.pow(cycle, 1.6);
      const r = 34 + easeIn * 110 * p.ring;
      const a = p.angle + time * (0.28 + (1 - easeIn) * 0.45);
      let x = cx + Math.cos(a) * r;
      let y = cy + Math.sin(a) * r * 0.8;

      if (pointer.current.active) {
        const dx = x - px;
        const dy = y - py;
        const dist = Math.hypot(dx, dy) + 1;
        const push = Math.exp(-(dist * dist) / 3600) * 14;
        x += (dx / dist) * push;
        y += (dy / dist) * push;
      }

      const alpha = Math.sin(cycle * Math.PI) * 0.85;
      ctx.fillStyle = p.size > 2 ? `rgba(186, 243, 255, ${alpha.toFixed(2)})` : `rgba(0, 229, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  return (
    <article ref={hostRef} className="more-card" aria-labelledby="more-to-come-h">
      <div className="more-visual">
        <canvas
          ref={canvasRef}
          width={420}
          height={250}
          className="more-canvas"
          aria-label="Partially formed liquid-metal structure with assembling particles"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            pointer.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, active: true };
          }}
          onPointerLeave={() => {
            pointer.current.active = false;
          }}
        />
        <span className="more-hint mono" aria-hidden="true">
          {animate ? "Move pointer across the forming alloy" : "Static view active"}
        </span>
      </div>

      <div className="more-copy">
        <div className="more-indicator">
          <span className={`dev-pulse ${animate ? "is-live" : ""}`} aria-hidden="true" />
          <span className="mono">MORE PROJECTS IN DEVELOPMENT.</span>
        </div>
        <h3 id="more-to-come-h">THE NEXT BUILD IS ALREADY TAKING SHAPE.</h3>
        <p className="lede">
          This portfolio is a living record of my work. New systems, experiments, applications and ideas will continue to
          appear here as I explore, build and improve.
        </p>
        <div className="exhibit-actions">
          <MagneticLink primary href={identity.github} target="_blank" rel="noreferrer" cursor="GitHub">
            Follow Ongoing Work on GitHub ↗
          </MagneticLink>
          <MagneticLink href="/hire" cursor="Collaborate">
            Discuss a Build or Role
          </MagneticLink>
        </div>
      </div>
    </article>
  );
}
