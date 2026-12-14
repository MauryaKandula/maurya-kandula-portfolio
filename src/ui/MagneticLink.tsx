"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePortfolioMode } from "./ModeContext";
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
  const { immersive, reduced } = usePortfolioMode();
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !immersive || reduced || !magnetic || !window.matchMedia("(pointer: fine)").matches) return;
    const M = MOTION.magnetic;
    const sx = new Spring(0, 0, M.k, M.c);
    const sy = new Spring(0, 0, M.k, M.c);
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { rootMargin: "48px" });
    observer.observe(el);
    const off = onTick((dt) => {
      if (!visible || (!state.pointer.seen && !el.style.translate)) return;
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
        el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      } else if (el.style.translate) {
        el.style.translate = "";
      }
    }, 15);
    return () => { observer.disconnect(); off(); el.style.translate = ""; };
  }, [magnetic, immersive, reduced]);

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
