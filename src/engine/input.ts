import { pointerToUv, state } from "./state";

/** Attaches window-level pointer/scroll input into the shared `state`. Returns a disposer. */
export function attachInput(): () => void {
  const onMove = (e: PointerEvent) => {
    const p = state.pointer;
    const uv = pointerToUv(e.clientX, e.clientY);
    p.x = uv.x; p.y = uv.y; p.px = e.clientX; p.py = e.clientY; p.seen = true; p.type = e.pointerType;
  };
  const onDown = (e: PointerEvent) => {
    onMove(e);
    state.pointer.down = true;
    const uv = pointerToUv(e.clientX, e.clientY);
    state.clicks.push({ x: uv.x, y: uv.y, px: uv.x, py: uv.y, t: performance.now() });
  };
  const onUp = () => { state.pointer.down = false; };
  const onLeave = () => { state.pointer.seen = false; };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointerup", onUp, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  return () => {
    state.clicks.length = 0;
    onUp();
    onLeave();
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    document.documentElement.removeEventListener("pointerleave", onLeave);
  };
}
