"use client";
import { useEffect, useRef } from "react";
import { onTick } from "@/engine/clock";
import { params } from "@/engine/params";
import { state, signal } from "@/engine/state";

/** Accessible hit surface follows the projected mesh. Native touch scrolling stays enabled. */
export default function SculptureControl() {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const d = state.sculpture;
    let id = -1, x = 0, y = 0, stamp = 0, touch = false, started = false;
    const finish = (event?: Event) => {
      if (event instanceof PointerEvent && event.pointerId !== id) return;
      if (event && (event.type !== "pointerup" || event.timeStamp - stamp > 100)) d.vx = d.vy = 0;
      if (id >= 0 && el.hasPointerCapture(id)) el.releasePointerCapture(id);
      id = -1; d.active = false; started = false;
      el.removeAttribute("data-held");
      document.documentElement.classList.remove("holding-mk");
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || id >= 0 || state.intro < 0.96 || !state.ocean.interactive || !(e.target instanceof Element)
        || e.target.closest("a,button,input,select,textarea,dialog,[role=button],.pv-shell,.ask-root,.mobile-drawer,.flagships")
        || !d.hit?.(e.clientX, e.clientY)) return;
      if (e.pointerType !== "touch") e.preventDefault();
      id = e.pointerId; x = e.clientX; y = e.clientY; stamp = e.timeStamp;
      touch = e.pointerType === "touch";
      d.active = !touch;
      el.setPointerCapture(id);
      d.vx = d.vy = 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x, dy = e.clientY - y;
      if (touch && !d.active) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 6) { finish(); return; }
        if (Math.abs(dx) < 6) return;
        d.active = true;
      }
      if (!d.active) return;
      if (!started) { signal("discovery"); started = true; }
      const dt = Math.max(0.008, (e.timeStamp - stamp) / 1000);
      const gain = params.ocean.dragGain;
      d.yaw += dx * gain;
      d.pitch = Math.max(-params.ocean.tiltLimit, Math.min(params.ocean.tiltLimit, d.pitch + (touch ? 0 : dy * gain)));
      d.vx = Math.max(-4, Math.min(4, dx * gain / dt));
      d.vy = touch ? 0 : Math.max(-2, Math.min(2, dy * gain / dt));
      x = e.clientX; y = e.clientY; stamp = e.timeStamp;
      el.dataset.held = "true";
      document.documentElement.classList.add("holding-mk");
    };
    const off = onTick(() => {
      el.style.transform = `translate3d(${d.left}px,${d.top}px,0)`;
      el.style.width = `${d.width}px`; el.style.height = `${d.height}px`;
      el.style.visibility = state.intro > 0.96 ? "visible" : "hidden";
    }, 110);
    window.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", finish);
    el.addEventListener("pointercancel", finish);
    el.addEventListener("lostpointercapture", finish);
    window.addEventListener("blur", finish);
    return () => {
      finish(); off(); d.yaw = d.pitch = d.vx = d.vy = 0;
      window.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", finish); el.removeEventListener("pointercancel", finish);
      el.removeEventListener("lostpointercapture", finish); window.removeEventListener("blur", finish);
    };
  }, []);
  return <button ref={ref} type="button" className="mk-hold" aria-label="MK sculpture" aria-describedby="mk-help"
    onKeyDown={e => {
      const d = state.sculpture;
      if (!state.ocean.interactive || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "Escape"].includes(e.key)) return;
      e.preventDefault();
      if (e.key === "Home" || e.key === "Escape") { d.vx = d.vy = 0; d.yaw = d.pitch = 0; d.resetTick++; }
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") d.yaw += (e.key === "ArrowRight" ? 1 : -1) * 0.35;
      else d.pitch = Math.max(-params.ocean.tiltLimit, Math.min(params.ocean.tiltLimit, d.pitch + (e.key === "ArrowDown" ? 0.15 : -0.15)));
    }}>
    <span id="mk-help" className="sr-only">Hold and drag to rotate. On touch screens, drag horizontally. Arrow keys rotate. Home or Escape resets orientation.</span>
  </button>;
}
