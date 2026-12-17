export type AnchorMode = "foreground" | "side" | "distant" | "background" | "absorbed";

export interface AnchorSpec {
  id: string;
  mode: AnchorMode;
  align: "left" | "right" | "center";
  contentSelector?: string;
  x: number;
  y: number;
  height: number;
  depth: number;
  yawBias: number;
  pitchBias: number;
  fogFactor: number;
  lightScale: number;
  rimBoost: number;
  interactive: boolean;
  mobileBg: { x: number; y: number; height: number; depth: number; fog: number; light: number; rim: number };
}

export interface ResolvedAnchor {
  id: string;
  index: number;
  top: number;
  bottom: number;
  mode: AnchorMode;
  interactive: boolean;
  x: number;
  y: number;
  height: number;
  depth: number;
  yawBias: number;
  pitchBias: number;
  fogFactor: number;
  lightScale: number;
  rimBoost: number;
  availW: number;
}

const ANCHOR_SPECS: AnchorSpec[] = [
  {
    id: "surface",
    mode: "foreground",
    align: "right",
    contentSelector: ".hero-content",
    x: 0.74, y: 0.50, height: 0.45, depth: 0,
    yawBias: -0.14, pitchBias: 0, fogFactor: 0, lightScale: 1, rimBoost: 1, interactive: true,
    mobileBg: { x: 0.50, y: 0.24, height: 0.24, depth: 0, fog: 0, light: 1, rim: 1 },
  },
  {
    id: "descent",
    mode: "side",
    align: "right",
    contentSelector: "#descent > div",
    x: 0.76, y: 0.50, height: 0.36, depth: -0.45,
    yawBias: -0.16, pitchBias: 0.03, fogFactor: 0.08, lightScale: 0.94, rimBoost: 1.06, interactive: true,
    mobileBg: { x: 0.72, y: 0.54, height: 0.46, depth: -3.2, fog: 0.68, light: 0.48, rim: 1.32 },
  },
  {
    id: "xero-os",
    mode: "background",
    align: "right",
    x: 0.80, y: 0.52, height: 0.28, depth: -3.2,
    yawBias: -0.12, pitchBias: 0.04, fogFactor: 0.62, lightScale: 0.50, rimBoost: 1.24, interactive: false,
    mobileBg: { x: 0.28, y: 0.52, height: 0.48, depth: -3.4, fog: 0.66, light: 0.48, rim: 1.35 },
  },
  {
    id: "work",
    mode: "background",
    align: "right",
    x: 0.82, y: 0.54, height: 0.30, depth: -3.3,
    yawBias: -0.10, pitchBias: 0.02, fogFactor: 0.64, lightScale: 0.48, rimBoost: 1.25, interactive: false,
    mobileBg: { x: 0.72, y: 0.52, height: 0.48, depth: -3.4, fog: 0.68, light: 0.46, rim: 1.35 },
  },
  {
    id: "current",
    mode: "side",
    align: "left",
    contentSelector: "#current > div",
    x: 0.18, y: 0.50, height: 0.33, depth: -0.55,
    yawBias: 0.20, pitchBias: 0.02, fogFactor: 0.14, lightScale: 0.86, rimBoost: 1.18, interactive: true,
    mobileBg: { x: 0.28, y: 0.54, height: 0.50, depth: -3.5, fog: 0.68, light: 0.46, rim: 1.38 },
  },
  {
    id: "skills",
    mode: "background",
    align: "left",
    x: 0.20, y: 0.54, height: 0.28, depth: -3.3,
    yawBias: 0.14, pitchBias: 0.03, fogFactor: 0.66, lightScale: 0.46, rimBoost: 1.26, interactive: false,
    mobileBg: { x: 0.70, y: 0.54, height: 0.48, depth: -3.5, fog: 0.70, light: 0.45, rim: 1.38 },
  },
  {
    id: "lab-preview",
    mode: "side",
    align: "right",
    contentSelector: "#lab-preview .lab-teaser-grid",
    x: 0.82, y: 0.52, height: 0.32, depth: -0.75,
    yawBias: -0.18, pitchBias: 0.02, fogFactor: 0.20, lightScale: 0.80, rimBoost: 1.24, interactive: true,
    mobileBg: { x: 0.30, y: 0.54, height: 0.50, depth: -3.5, fog: 0.70, light: 0.44, rim: 1.40 },
  },
  {
    id: "frontier",
    mode: "background",
    align: "right",
    x: 0.80, y: 0.50, height: 0.28, depth: -3.4,
    yawBias: -0.12, pitchBias: 0.03, fogFactor: 0.70, lightScale: 0.44, rimBoost: 1.30, interactive: false,
    mobileBg: { x: 0.72, y: 0.52, height: 0.50, depth: -3.6, fog: 0.72, light: 0.44, rim: 1.40 },
  },
  {
    id: "about",
    mode: "side",
    align: "left",
    contentSelector: "#about .about-grid",
    x: 0.18, y: 0.52, height: 0.32, depth: -0.70,
    yawBias: 0.20, pitchBias: 0.02, fogFactor: 0.24, lightScale: 0.76, rimBoost: 1.30, interactive: true,
    mobileBg: { x: 0.28, y: 0.54, height: 0.50, depth: -3.6, fog: 0.72, light: 0.44, rim: 1.42 },
  },
  {
    id: "github",
    mode: "background",
    align: "right",
    x: 0.80, y: 0.52, height: 0.28, depth: -3.4,
    yawBias: -0.12, pitchBias: 0.03, fogFactor: 0.72, lightScale: 0.44, rimBoost: 1.32, interactive: false,
    mobileBg: { x: 0.70, y: 0.54, height: 0.48, depth: -3.6, fog: 0.72, light: 0.44, rim: 1.42 },
  },
  {
    id: "contact",
    mode: "foreground",
    align: "right",
    contentSelector: "#contact .hero-cta",
    x: 0.78, y: 0.50, height: 0.36, depth: -0.25,
    yawBias: -0.14, pitchBias: 0, fogFactor: 0.12, lightScale: 0.88, rimBoost: 1.38, interactive: true,
    mobileBg: { x: 0.58, y: 0.56, height: 0.52, depth: -3.2, fog: 0.62, light: 0.54, rim: 1.45 },
  },
];

/** Measure section bounds & negative-space exclusion rectangles once on layout changes. */
export function measureAnchors(): ResolvedAnchor[] {
  const vw = Math.max(320, window.innerWidth);
  const vh = Math.max(480, window.innerHeight);
  const wide = vw > 960;
  const top = Math.min(74, vh * 0.14);
  const stageH = Math.min(vw * 0.48, vh * 0.24);

  return ANCHOR_SPECS.map((spec, index) => {
    const sec = document.getElementById(spec.id);
    const rect = sec?.getBoundingClientRect();
    const docTop = rect ? rect.top + window.scrollY : index * vh;
    const docBot = rect ? rect.bottom + window.scrollY : docTop + vh;

    if (!wide) {
      if (spec.id === "surface") {
        return {
          id: spec.id,
          index,
          top: docTop,
          bottom: docBot,
          mode: "foreground",
          interactive: true,
          x: 0.50,
          y: (top + stageH * 0.5) / vh,
          height: (stageH / vh) * 0.74,
          depth: 0,
          yawBias: 0,
          pitchBias: 0,
          fogFactor: 0,
          lightScale: 1,
          rimBoost: 1,
          availW: vw,
        };
      }
      const m = spec.mobileBg;
      return {
        id: spec.id,
        index,
        top: docTop,
        bottom: docBot,
        mode: "background",
        interactive: false,
        x: m.x,
        y: m.y,
        height: m.height,
        depth: m.depth,
        yawBias: spec.yawBias,
        pitchBias: spec.pitchBias,
        fogFactor: m.fog,
        lightScale: m.light,
        rimBoost: m.rim,
        availW: vw,
      };
    }

    if (spec.mode === "background" || spec.mode === "distant") {
      return {
        id: spec.id,
        index,
        top: docTop,
        bottom: docBot,
        mode: spec.mode,
        interactive: false,
        x: spec.x,
        y: spec.y,
        height: spec.height,
        depth: spec.depth,
        yawBias: spec.yawBias,
        pitchBias: spec.pitchBias,
        fogFactor: spec.fogFactor,
        lightScale: spec.lightScale,
        rimBoost: spec.rimBoost,
        availW: 0,
      };
    }

    // Measure primary content exclusion zone on desktop/ultrawide
    const contentEl = spec.contentSelector ? document.querySelector<HTMLElement>(spec.contentSelector) : null;
    const contentRect = contentEl?.getBoundingClientRect();
    let minX = spec.align === "left" ? 24 : vw * 0.52;
    let maxX = spec.align === "left" ? vw * 0.48 : vw - 52;

    if (contentRect) {
      if (spec.align === "right") {
        minX = Math.max(contentRect.right + 28, vw * 0.52);
      } else {
        maxX = Math.min(contentRect.left - 28, vw * 0.48);
      }
    }

    const availW = Math.max(0, maxX - minX);
    if (availW < 185) {
      return {
        id: spec.id,
        index,
        top: docTop,
        bottom: docBot,
        mode: "background",
        interactive: false,
        x: spec.align === "left" ? 0.24 : 0.78,
        y: 0.52,
        height: 0.28,
        depth: -3.2,
        yawBias: spec.yawBias,
        pitchBias: spec.pitchBias,
        fogFactor: 0.68,
        lightScale: 0.46,
        rimBoost: 1.28,
        availW,
      };
    }

    const centerX = (minX + maxX) * 0.5;
    const maxHeightForW = (availW * 0.84) / (1.88 * vh);
    const height = Math.max(0.18, Math.min(spec.height, maxHeightForW, 0.48));
    const halfPx = (height * vh) * 0.5;
    const safeY = Math.min(vh - 36 - halfPx, Math.max(84 + halfPx, spec.y * vh));

    return {
      id: spec.id,
      index,
      top: docTop,
      bottom: docBot,
      mode: spec.mode,
      interactive: true,
      x: centerX / vw,
      y: safeY / vh,
      height,
      depth: spec.depth,
      yawBias: spec.yawBias,
      pitchBias: spec.pitchBias,
      fogFactor: spec.fogFactor,
      lightScale: spec.lightScale,
      rimBoost: spec.rimBoost,
      availW,
    };
  });
}

/** Select the active anchor using viewport focal point + ±9% hysteresis band to prevent boundary jitter. */
export function selectAnchor(anchors: ResolvedAnchor[], scrollY: number, viewH: number, prevIdx: number): ResolvedAnchor {
  if (!anchors.length) throw new Error("No spatial anchors measured");
  const focal = scrollY + viewH * 0.42;
  const hyst = viewH * 0.09;
  const clampedPrev = Math.max(0, Math.min(anchors.length - 1, prevIdx));
  const cur = anchors[clampedPrev];

  // Stay in current anchor while focal point remains inside [top - hyst, bottom + hyst]
  if (focal >= cur.top - hyst && focal <= cur.bottom + hyst) {
    return cur;
  }

  let best = anchors[0];
  for (let i = 0; i < anchors.length; i++) {
    if (focal >= anchors[i].top - hyst * 0.25) {
      best = anchors[i];
    }
  }
  return best;
}
