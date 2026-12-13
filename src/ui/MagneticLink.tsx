"use client";
import { useEffect, useRef } from "react";
import { onTick } from "@/engine/clock";
import { Spring } from "@/engine/spring";
import { state } from "@/engine/state";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & { cursor?: string; primary?: boolean; magnetic?: boolean };

/** Magnetic link-button: translates toward the pointer inside a 36px field (max ±6px... scaled up for large targets), spring return. */
export default function MagneticLink({ cursor, primary, magnetic = true, className = "", children, ...rest }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !magnetic || !window.matchMedia("(pointer: fine)").matches) return;
    const sx = new Spring(0, 0, 280, 22), sy = new Spring(0, 0, 280, 22);
    const off = onTick((dt) => {
      const r = el.getBoundingClientRect();
      const p = state.pointer;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = p.px - cx, dy = p.py - cy;
      const inside = p.seen && Math.abs(dx) < r.width / 2 + 36 && Math.abs(dy) < r.height / 2 + 36;
      sx.target = inside ? Math.max(-9, Math.min(9, dx * 0.22)) : 0;
      sy.target = inside ? Math.max(-7, Math.min(7, dy * 0.28)) : 0;
      const x = sx.step(dt), y = sy.step(dt);
      el.style.transform = Math.abs(x) + Math.abs(y) > 0.02 || sx.v !== 0 ? `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)` : "";
    }, 15);
    return off;
  }, [magnetic]);
  return (
    <a ref={ref} data-cursor={cursor} className={`btn ${primary ? "btn-primary" : ""} ${className}`} {...rest}>
      <span className="btn-label">{children}</span>
    </a>
  );
}
