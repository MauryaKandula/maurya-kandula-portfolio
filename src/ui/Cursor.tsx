"use client";
import { useEffect, useRef } from "react";
import { onTick } from "@/engine/clock";
import { MOTION } from "@/engine/motionConfig";
import { Spring } from "@/engine/spring";
import { state } from "@/engine/state";

/** Context-sensitive cursor: ring + dot on a shared spring system; label comes from [data-cursor] under the pointer. */
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;
    document.documentElement.classList.add("has-cursor");
    const x = new Spring(0, 0, MOTION.cursor.k, MOTION.cursor.c);
    const y = new Spring(0, 0, MOTION.cursor.k, MOTION.cursor.c);
    const s = new Spring(1, 1, MOTION.cursor.scaleK, MOTION.cursor.scaleC);
    let text = "";
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement)?.closest?.("[data-cursor]") as HTMLElement | null;
      text = t?.dataset.cursor ?? "";
      s.target = text ? 2.3 : 1;
      ring.current?.classList.toggle("is-active", !!text);
      if (label.current) label.current.textContent = text;
    };
    window.addEventListener("pointerover", over, { passive: true });
    const off = onTick((dt) => {
      const p = state.pointer;
      if (!p.seen) { ring.current!.style.opacity = "0"; dot.current!.style.opacity = "0"; return; }
      ring.current!.style.opacity = "1"; dot.current!.style.opacity = "1";
      x.target = p.px; y.target = p.py;
      const sc = s.step(dt) * (p.down ? 0.78 : 1);
      ring.current!.style.transform = `translate3d(${x.step(dt)}px,${y.step(dt)}px,0) translate(-50%,-50%) scale(${sc})`;
      dot.current!.style.transform = `translate3d(${p.px}px,${p.py}px,0) translate(-50%,-50%)`;
    }, 20);
    return () => { off(); window.removeEventListener("pointerover", over); document.documentElement.classList.remove("has-cursor"); };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true"><span ref={label} /></div>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
