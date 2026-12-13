/** Semi-implicit damped spring. Frame-rate independent via sub-stepping. */
export class Spring {
  v = 0;
  constructor(public x = 0, public target = 0, public k = 90, public c = 14) {}
  step(dt: number): number {
    const n = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      const a = this.k * (this.target - this.x) - this.c * this.v;
      this.v += a * h;
      this.x += this.v * h;
    }
    return this.x;
  }
}
