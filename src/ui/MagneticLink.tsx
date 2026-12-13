"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { onTick } from "@/engine/clock";
import { MOTION } from "@/engine/motionConfig";
import { Spring } from "@/engine/spring";
import { state } from "@/engine/state";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  cursor?: string;
  primary?: boolean;
  magnetic?: boolean;
};

/** Magnetic button supporting internal Next.js routes and external/hash anchors. */
export default function MagneticLink({
  href,
  cursor,
  primary,
  magnetic = true,
  className = "",
  children,
  ...rest
}: Props) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !magnetic || !window.matchMedia("(pointer: fine)").matches) return;
    const M = MOTION.magnetic;
    const sx = new Spring(0, 0, M.k, M.c);
    const sy = new Spring(0, 0, M.k, M.c);
    const off = onTick((dt) => {
      const r = el.getBoundingClientRect();
      const p = state.pointer;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = p.px - cx;
      const dy = p.py - cy;
      const inside = p.seen && Math.abs(dx) < r.width / 2 + M.radius && Math.abs(dy) < r.height / 2 + M.radius;
      sx.target = inside ? Math.max(-M.maxOffsetX, Math.min(M.maxOffsetX, dx * 0.18)) : 0;
      sy.target = inside ? Math.max(-M.maxOffsetY, Math.min(M.maxOffsetY, dy * 0.22)) : 0;
      const x = sx.step(dt);
      const y = sy.step(dt);
      if (Math.abs(x) + Math.abs(y) > 0.02 || sx.v !== 0) {
        el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
      } else if (el.style.transform) {
        el.style.transform = "";
      }
    }, 15);
    return off;
  }, [magnetic]);

  const cls = `btn ${primary ? "btn-primary" : ""} ${className}`.trim();
  const isInternalRoute = href.startsWith("/") && !href.endsWith(".pdf");

  if (isInternalRoute) {
    return (
      <Link ref={ref} href={href} data-cursor={cursor} className={cls} {...rest}>
        <span className="btn-label">{children}</span>
      </Link>
    );
  }

  return (
    <a ref={ref} href={href} data-cursor={cursor} className={cls} {...rest}>
      <span className="btn-label">{children}</span>
    </a>
  );
}
