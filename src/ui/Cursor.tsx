"use client";
import { useEffect, useRef } from "react";
import { clock, onTick } from "@/engine/clock";
import { params } from "@/engine/params";
import { state } from "@/engine/state";

// MK / Pulse. The dot is always the hotspot. Only the surrounding marks change.
const marks = {
  dot: "",
  link: "M0 -12a12 12 0 1 1 0 24a12 12 0 1 1 0 -24",
  grab: "M-6 -11h-5v5M6 -11h5v5M-6 11h-5v-5M6 11h5v-5",
  grabbing: "M-3 -7h-4v4M3 -7h4v4M-3 7h-4v-4M3 7h4v-4",
  rotate: "M-12 1A12 12 0 0 1 9 -8l-1 -6M9 -8l-6 1M12 -1A12 12 0 0 1 -9 8l1 6M-9 8l6 -1",
  horizontal: "M-5 0h-10l5 -5M-15 0l5 5M5 0h10l-5 -5M15 0l-5 5",
  inspect: "M0 -14v7M0 14v-7M-14 0h7M14 0h-7M-9 -4Q-8 -8 -4 -9M9 4Q8 8 4 9",
  text: "M-4 -9h8M0 -9v18M-4 9h8",
  audio: "M-9 -2v4M-5 -6v12M0 -10v20M5 -4v8M9 -2v4",
  loading: "M0 -11A11 11 0 0 1 11 0M0 11A11 11 0 0 1 -11 0M-10 -4l1 -2",
  unavailable: "M0 -9a9 9 0 1 1 0 18a9 9 0 1 1 0 -18M-6 6L6 -6",
};
type Mark = keyof typeof marks;
function resolveMark(target: Element, e: PointerEvent, overMesh: () => boolean): Mark {
  if (target.closest(":disabled,[aria-disabled=true]")) return "unavailable";
  if (target.closest(".entry-sound,.mute,[aria-label^='Sound settings']")) return "audio";
  if (target.closest("[aria-busy=true]")) return "loading";
  if (target.closest("[data-cursor=Inspect],a[href*='/work/'],.arch-svg g[transform],.xero-node,.xero-prompt-btn")) return "inspect";
  if (target.closest("a,button:not(.mk-hold),summary,[role=button]")) return "link";
  if (target.closest(".flag-rail")) return e.buttons ? "grabbing" : "horizontal";
  if (target.closest(".entry")) return "loading";
  if (target.closest(".pv-shell,.lab-card,.archive-card,.exhibit-card,.lab-teaser-grid,.secondary-grid")) return "inspect";
  const d = state.sculpture;
  if (state.intro >= .96 && !target.closest(".flagships,.ask-root,.mobile-drawer") &&
    e.clientX >= d.left && e.clientX <= d.left+d.width && e.clientY >= d.top && e.clientY <= d.top+d.height &&
    overMesh()) return "grab";
  return target.closest("p,li,blockquote,pre,code") ? "text" : "dot";
}

export default function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const fine = matchMedia("(hover: hover) and (pointer: fine) and (forced-colors: none) and (prefers-reduced-motion: no-preference)");
    const html = document.documentElement;
    const core = el.querySelector("b")!;
    const glyph = el.querySelector("path")!;
    let mark: Mark = "dot", spin = 0;
    const show = (next: Mark) => {
      if (next === mark) return;
      mark = next;
      el.dataset.mark = mark;
      glyph.setAttribute("d", marks[mark]);
      glyph.removeAttribute("transform");
    };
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
    let hitFrame = -1, hit = false;
    const overMesh = () => {
      if (clock.frame !== hitFrame) {
        hit = !!state.sculpture.hit?.(x, y);
        hitFrame = clock.frame;
      }
      return hit;
    };
    const move = (e: PointerEvent) => {
      const target = e.target;
      if (!fine.matches || e.pointerType !== "mouse" || !(target instanceof Element)
        || target.closest("input,textarea,select,dialog,[contenteditable],.pv-ink-pad")
        || (e.buttons && !window.getSelection()?.isCollapsed)) return hide();
      x = e.clientX;
      y = e.clientY;
      place(core, x, y);
      if (!visible) {
        for (const dot of trail) { dot.x = x; dot.y = y; place(dot.node, x, y); }
        html.classList.add("has-cursor");
        visible = true;
      }
      if (target.closest(".mk-hold") || state.sculpture.active || (mark === "grab" && e.type === "pointerdown")) {
        show(e.buttons ? (html.classList.contains("holding-mk") ? "rotate" : "grabbing") : "grab");
      } else show(resolveMark(target, e, overMesh));
      moving = true;
    };
    const press = (e: PointerEvent) => {
      move(e);
      if (visible) { el.dataset.pulse = e.type === "pointerup" ? "release" : "click"; rx = e.clientX; ry = e.clientY; age = 0; }
    };
    const off = onTick(dt => {
      if (!visible) return;
      const { trailMs, rippleMs } = params.animation;
      if (mark === "loading") {
        spin = (spin + dt * 200) % 360;
        glyph.setAttribute("transform", "rotate(" + spin + ")");
      }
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
        place(ripple, rx, ry, (el.dataset.pulse === "release" ? 1.35 : 0.75) * (1 - (1 - age) ** 3));
        ripple.style.opacity = String((1 - age) ** 2);
      }
    }, 20);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", move);
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", press);
    window.addEventListener("pointercancel", hide);
    window.addEventListener("blur", hide);
    html.addEventListener("pointerleave", hide);
    fine.addEventListener("change", hide);
    return () => {
      hide(); off();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", press);
      window.removeEventListener("pointercancel", hide);
      window.removeEventListener("blur", hide);
      html.removeEventListener("pointerleave", hide);
      fine.removeEventListener("change", hide);
    };
  }, []);
  return <div ref={root} aria-hidden="true" className="pulse-cursor"><i /><i /><i /><i /><i /><b><svg viewBox="-18 -18 36 36"><path /></svg></b><span /></div>;
}
