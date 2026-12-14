"use client";
import { useEffect, useRef } from "react";
import { onTick } from "@/engine/clock";
import { MOTION } from "@/engine/motionConfig";
import { Spring } from "@/engine/spring";
import { state } from "@/engine/state";

/** Per-character, direction-sensitive distortion: letters near the pointer are dragged gently along its velocity. */
export function SplitText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`split-word ${className}`.trim()} aria-label={text}>
      {Array.from(text).map((c, i) => (
        <span className="ch-mask" aria-hidden="true" key={i}>
          <span className="ch" data-ch>{c === " " ? "\u00A0" : c}</span>
        </span>
      ))}
    </span>
  );
}

export function useTextDistortion(root: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const rafOff = useRef<null | (() => void)>(null);
  useEffect(() => {
    const el = root.current;
    if (!enabled || !el) return;
    const T = MOTION.textDistortion;
    const chars = Array.from(el.querySelectorAll<HTMLElement>("[data-ch]"));
    const sx = chars.map(() => new Spring(0, 0, T.k, T.c));
    const sy = chars.map(() => new Spring(0, 0, T.k, T.c));
    const sk = chars.map(() => new Spring(0, 0, T.k, T.c));
    let rects: { cx: number; cy: number }[] = [];
    const measure = () => {
      rects = chars.map((c) => {
        const r = c.parentElement!.getBoundingClientRect();
        return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
      });
    };
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) measure();
    });
    observer.observe(el);
    window.addEventListener("resize", measure);
    let lx = state.pointer.px, ly = state.pointer.py, vx = 0, vy = 0, n = 0;
    rafOff.current = onTick((dt) => {
      if (!visible) return;
      if (++n % 20 === 0) measure();
      const p = state.pointer;
      vx += ((p.px - lx) / dt - vx) * Math.min(1, dt * 8);
      vy += ((p.py - ly) / dt - vy) * Math.min(1, dt * 8);
      lx = p.px; ly = p.py;
      for (let i = 0; i < chars.length; i++) {
        const dx = p.px - rects[i].cx, dy = p.py - rects[i].cy;
        const inf = p.seen ? Math.exp(-(dx * dx + dy * dy) / (2 * T.radius * T.radius)) : 0;
        sx[i].target = Math.max(-T.maxX, Math.min(T.maxX, vx * 0.016)) * inf;
        sy[i].target = Math.max(-T.maxY, Math.min(T.maxY, vy * 0.014)) * inf;
        sk[i].target = Math.max(-T.maxSkew, Math.min(T.maxSkew, -vx * 0.005)) * inf;
        const x = sx[i].step(dt), y = sy[i].step(dt), k = sk[i].step(dt);
        if (Math.abs(x) + Math.abs(y) + Math.abs(k) > 0.01 || sx[i].v !== 0) chars[i].style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) skewX(${k.toFixed(2)}deg)`;
      }
    }, 10);
    return () => { observer.disconnect(); window.removeEventListener("resize", measure); rafOff.current?.(); chars.forEach((c) => (c.style.transform = "")); };
  }, [root, enabled]);
}
