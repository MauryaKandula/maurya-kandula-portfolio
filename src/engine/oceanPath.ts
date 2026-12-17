import { onTick } from "./clock";
import { measureAnchors, selectAnchor, type ResolvedAnchor } from "./spatialAnchors";
import { state } from "./state";

export function attachOceanPath() {
  let anchors: ResolvedAnchor[] = [];
  let activeIdx = 0;

  const measure = () => {
    anchors = measureAnchors();
  };

  const observer = new ResizeObserver(measure);
  observer.observe(document.body);
  window.addEventListener("resize", measure);
  measure();

  const off = onTick(() => {
    if (!anchors.length) return;
    const picked = selectAnchor(anchors, window.scrollY, window.innerHeight, activeIdx);
    const changed = picked.index !== activeIdx;
    activeIdx = picked.index;

    const dissolved = state.ocean.absorption >= 0.78;
    Object.assign(state.ocean, {
      anchorId: picked.id,
      mode: picked.mode,
      interactive: picked.interactive,
      x: picked.x,
      y: picked.y,
      height: picked.height,
      depth: picked.depth,
      yawBias: picked.yawBias,
      pitchBias: picked.pitchBias,
      fogFactor: picked.fogFactor,
      lightScale: picked.lightScale,
      rimBoost: picked.rimBoost,
      availW: picked.availW,
      snap: changed && dissolved,
    });
  }, 15);

  return () => {
    off();
    observer.disconnect();
    window.removeEventListener("resize", measure);
  };
}
