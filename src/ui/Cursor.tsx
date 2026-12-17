"use client";
import { useEffect, useRef } from "react";
import { onTick } from "@/engine/clock";
import { params } from "@/engine/params";

export default function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const html = document.documentElement;
    const core = el.querySelector("b")!;
    const ripple = el.querySelector("span")!;
    const trail = Array.from(el.querySelectorAll("i"), node => ({ node, x: 0, y: 0 }));
    const place = (node: HTMLElement, x: number, y: number, scale = 1) => {
      node.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${scale})`;
    };
    let visible = false, x = 0, y = 0, rx = 0, ry = 0, age = Infinity, moving = false;
    const hide = () => {
      visible = false;
      age = Infinity;
      ripple.style.opacity = "0";
      html.classList.remove("has-cursor");
    };
    const move = (e: PointerEvent) => {
      const target = e.target;
      if (!fine.matches || e.pointerType !== "mouse" || !(target instanceof Element)
        || target.closest("input,textarea,select,dialog,[contenteditable],.pv-ink-pad,.mk-hold")
        || (e.buttons && !window.getSelection()?.isCollapsed)) return hide();
      x = e.clientX;
      y = e.clientY;
      place(core, x, y);
      if (!visible) {
        for (const dot of trail) { dot.x = x; dot.y = y; place(dot.node, x, y); }
        html.classList.add("has-cursor");
        visible = true;
      }
      const control = target.closest("a,button,summary,[role=button],.arch-svg g[transform]");
      el.classList.toggle("is-link", !!control);
      // Only the tail gravitates toward the control. The core stays at clientX/Y.
      if (control) {
        const r = control.getBoundingClientRect();
        x += Math.max(-4, Math.min(4, (r.left + r.width / 2 - x) * 0.15));
        y += Math.max(-4, Math.min(4, (r.top + r.height / 2 - y) * 0.15));
      }
      el.classList.toggle("is-preview", !!target.closest(".pv-shell,.lab-card"));
      moving = true;
    };
    const press = (e: PointerEvent) => {
      move(e);
      if (visible) { rx = e.clientX; ry = e.clientY; age = 0; }
    };
    const off = onTick(dt => {
      if (!visible) return;
      const { trailMs, rippleMs } = params.animation;
      if (moving) {
        const k = 1 - Math.exp(-dt * 1000 * trail.length / trailMs);
        let tx = x, ty = y;
        for (const dot of trail) {
          dot.x += (tx - dot.x) * k;
          dot.y += (ty - dot.y) * k;
          place(dot.node, dot.x, dot.y);
          tx = dot.x; ty = dot.y;
        }
        moving = Math.abs(tx - x) + Math.abs(ty - y) > 0.2;
      }
      if (age < 1) {
        age = Math.min(1, age + dt * 1000 / rippleMs);
        place(ripple, rx, ry, 1 - (1 - age) ** 3);
        ripple.style.opacity = String((1 - age) ** 2);
      }
    }, 20);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", move);
    window.addEventListener("pointerdown", press);
    window.addEventListener("blur", hide);
    html.addEventListener("pointerleave", hide);
    fine.addEventListener("change", hide);
    return () => {
      hide(); off();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("blur", hide);
      html.removeEventListener("pointerleave", hide);
      fine.removeEventListener("change", hide);
    };
  }, []);
  return <div ref={root} aria-hidden="true" className="pulse-cursor"><i /><i /><i /><i /><i /><b /><span /></div>;
}
