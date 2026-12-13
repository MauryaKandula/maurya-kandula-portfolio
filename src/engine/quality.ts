import { state } from "./state";

export type TierName = "high" | "medium" | "low" | "minimal";
export interface Tier { name: TierName; dpr: number; sim: number; dye: number; pressureIter: number; segments: number }

export const TIERS: Record<TierName, Tier> = {
  high: { name: "high", dpr: 2, sim: 192, dye: 768, pressureIter: 20, segments: 56 },
  medium: { name: "medium", dpr: 1.5, sim: 128, dye: 512, pressureIter: 14, segments: 40 },
  low: { name: "low", dpr: 1, sim: 96, dye: 320, pressureIter: 10, segments: 28 },
  minimal: { name: "minimal", dpr: 0.75, sim: 64, dye: 192, pressureIter: 6, segments: 20 },
};
const ORDER: TierName[] = ["high", "medium", "low", "minimal"];

export function initialTier(): TierName {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 820;
  const cores = navigator.hardwareConcurrency ?? 4;
  if (coarse || small) return cores >= 8 ? "medium" : "low";
  return cores >= 8 ? "high" : "medium";
}

/**
 * Measured adaptive quality. Collects frame times in windows; steps the tier down when the
 * window average blows the 60fps budget and (cautiously) back up when there is lots of headroom.
 */
export class QualityController {
  private samples: number[] = [];
  private warmup = 90;
  private cooldown = 0;
  private upChecks = 0;
  private noUp = false;
  tier: TierName;
  constructor(start: TierName, private onChange: (t: Tier) => void) {
    this.tier = start;
  }
  push(dtMs: number) {
    if (this.warmup > 0) { this.warmup--; return; }
    this.samples.push(dtMs);
    if (this.cooldown > 0) { this.cooldown--; this.samples.length = 0; return; }
    if (this.samples.length < 90) return;
    const avg = this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
    const sorted = [...this.samples].sort((a, b) => a - b);
    const p95 = sorted[Math.floor(sorted.length * 0.95)];
    this.samples.length = 0;
    state.fps = 1000 / avg;
    state.frameMs = avg;
    const i = ORDER.indexOf(this.tier);
    if ((avg > 19.5 || p95 > 34) && i < ORDER.length - 1) {
      this.noUp = true;
      this.set(ORDER[i + 1]);
    } else if (!this.noUp && avg < 9.5 && p95 < 13 && i > 0) {
      // only upgrade after sustained headroom; a downgrade right after will lock it in
      if (++this.upChecks >= 4) this.set(ORDER[i - 1]);
    } else {
      this.upChecks = 0;
    }
  }
  private set(n: TierName) {
    this.tier = n;
    this.upChecks = 0;
    this.cooldown = 60;
    this.warmup = 20;
    state.tier = n;
    this.onChange(TIERS[n]);
  }
}

