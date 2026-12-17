import * as THREE from "three";
import {
  simVert, advectionFrag, divergenceFrag, curlFrag, vorticityFrag, viscosityFrag,
  pressureFrag, gradientFrag, clearFrag, splatFrag, ambientFrag, absorbVelFrag, absorbInkFrag,
} from "./shaders/fluid";
import { params } from "./params";

class DoubleFBO {
  read: THREE.WebGLRenderTarget;
  write: THREE.WebGLRenderTarget;
  constructor(public w: number, public h: number, filter: typeof THREE.LinearFilter | typeof THREE.NearestFilter) {
    this.read = makeRT(w, h, filter);
    this.write = makeRT(w, h, filter);
  }
  swap() { const t = this.read; this.read = this.write; this.write = t; }
  dispose() { this.read.dispose(); this.write.dispose(); }
}

function makeRT(w: number, h: number, filter: typeof THREE.LinearFilter | typeof THREE.NearestFilter) {
  return new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType, format: THREE.RGBAFormat,
    minFilter: filter, magFilter: filter,
    wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false, stencilBuffer: false,
  });
}

function res(short: number, aspect: number): [number, number] {
  const a = aspect < 1 ? 1 / aspect : aspect;
  const lo = Math.round(short), hi = Math.round(short * a);
  return aspect >= 1 ? [hi, lo] : [lo, hi];
}

export function supportsFluid(gl: THREE.WebGLRenderer): boolean {
  return gl.capabilities.isWebGL2 && (gl.extensions.has("EXT_color_buffer_float") || gl.extensions.has("EXT_color_buffer_half_float"));
}

export interface SplatInput { x: number; y: number; dx: number; dy: number; color: [number, number, number]; radius: number }

/** GPU fluid simulation: all state lives in half-float framebuffers; the CPU only issues draw calls. */
export class FluidSim {
  velocity!: DoubleFBO; dye!: DoubleFBO; pressure!: DoubleFBO; ink!: DoubleFBO;
  divergence!: THREE.WebGLRenderTarget; curl!: THREE.WebGLRenderTarget;
  private scene = new THREE.Scene();
  private cam = new THREE.Camera();
  private mesh: THREE.Mesh;
  private geo = new THREE.BufferGeometry();
  private mats: Record<string, THREE.ShaderMaterial> = {};
  private time = 0;
  aspect = 1;

  constructor(private gl: THREE.WebGLRenderer, private simRes: number, private dyeRes: number, aspect: number) {
    this.geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const mk = (frag: string, u: Record<string, THREE.IUniform>) =>
      new THREE.ShaderMaterial({ vertexShader: simVert, fragmentShader: frag, uniforms: { texelSize: { value: new THREE.Vector2() }, ...u }, depthTest: false, depthWrite: false });
    const t = () => ({ value: null as THREE.Texture | null });
    this.mats = {
      advection: mk(advectionFrag, { uVelocity: t(), uSource: t(), dt: { value: 0 }, dissipation: { value: 0 }, maxValue: { value: 1e4 } }),
      divergence: mk(divergenceFrag, { uVelocity: t() }),
      curl: mk(curlFrag, { uVelocity: t() }),
      vorticity: mk(vorticityFrag, { uVelocity: t(), uCurl: t(), curlStrength: { value: 0 }, dt: { value: 0 } }),
      viscosity: mk(viscosityFrag, { uVelocity: t(), k: { value: 0 } }),
      pressure: mk(pressureFrag, { uPressure: t(), uDivergence: t() }),
      gradient: mk(gradientFrag, { uPressure: t(), uVelocity: t() }),
      clear: mk(clearFrag, { uTexture: t(), value: { value: 0.8 } }),
      splat: mk(splatFrag, { uTarget: t(), aspect: { value: 1 }, color: { value: new THREE.Vector3() }, point: { value: new THREE.Vector2() }, radius: { value: 0.01 } }),
      ambient: mk(ambientFrag, { uVelocity: t(), uTime: { value: 0 }, uAmbient: { value: 1 }, uTurb: { value: 1 }, aspect: { value: 1 }, dt: { value: 0 } }),
      absorbVel: mk(absorbVelFrag, { uVelocity: t(), uMkMask: t(), uMode: { value: 0 }, uStrength: { value: 0 }, uScrollDir: { value: 1 }, uMkCenter: { value: new THREE.Vector2(0.7, 0.5) }, uTime: { value: 0 }, aspect: { value: 1 }, dt: { value: 0 } }),
      absorbInk: mk(absorbInkFrag, { uInk: t(), uMkMask: t(), uDeposit: { value: 0 }, uConsume: { value: 0 }, uDecay: { value: 0.35 }, dt: { value: 0 } }),
    };
    this.mesh = new THREE.Mesh(this.geo, this.mats.clear);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
    this.allocate(aspect);
  }

  private allocate(aspect: number) {
    this.aspect = aspect;
    const [sw, sh] = res(this.simRes, aspect);
    const [dw, dh] = res(this.dyeRes, aspect);
    this.velocity = new DoubleFBO(sw, sh, THREE.LinearFilter);
    this.pressure = new DoubleFBO(sw, sh, THREE.NearestFilter);
    this.dye = new DoubleFBO(dw, dh, THREE.LinearFilter);
    this.ink = new DoubleFBO(sw, sh, THREE.LinearFilter);
    this.divergence = makeRT(sw, sh, THREE.NearestFilter);
    this.curl = makeRT(sw, sh, THREE.NearestFilter);
  }

  private freeTargets() {
    this.velocity.dispose(); this.pressure.dispose(); this.dye.dispose(); this.ink.dispose();
    this.divergence.dispose(); this.curl.dispose();
  }

  /** Re-allocate at a new quality tier / aspect. Old buffers are disposed (no GPU memory leak). */
  resize(simRes: number, dyeRes: number, aspect: number) {
    if (simRes === this.simRes && dyeRes === this.dyeRes && Math.abs(aspect - this.aspect) < 0.02) return;
    this.freeTargets();
    this.simRes = simRes; this.dyeRes = dyeRes;
    this.allocate(aspect);
  }

  private blit(mat: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null, texel?: THREE.Vector2) {
    if (texel) mat.uniforms.texelSize.value.copy(texel);
    this.mesh.material = mat;
    this.gl.setRenderTarget(target);
    this.gl.render(this.scene, this.cam);
  }

  private texel(f: { w: number; h: number }) { return new THREE.Vector2(1 / f.w, 1 / f.h); }
  private vTexel = new THREE.Vector2();
  private dTexel = new THREE.Vector2();

  splat(s: SplatInput) {
    const m = this.mats.splat;
    const v = this.velocity, d = this.dye;
    m.uniforms.aspect.value = this.aspect;
    m.uniforms.point.value.set(s.x, s.y);
    m.uniforms.radius.value = s.radius * s.radius * (this.aspect > 1 ? 1 : 1 / this.aspect) * 0.25;
    m.uniforms.uTarget.value = v.read.texture;
    m.uniforms.color.value.set(s.dx, s.dy, 0);
    this.blit(m, v.write, this.vTexel.set(1 / v.w, 1 / v.h)); v.swap();
    m.uniforms.uTarget.value = d.read.texture;
    m.uniforms.color.value.set(...s.color);
    this.blit(m, d.write, this.dTexel.set(1 / d.w, 1 / d.h)); d.swap();
  }

  applyAbsorption(
    mkMaskTex: THREE.Texture,
    opts: { mode: number; velStrength: number; scrollDir: number; centerX: number; centerY: number; deposit: number; consume: number; decay: number; dt: number },
  ) {
    const v = this.velocity;
    const vt = this.vTexel.set(1 / v.w, 1 / v.h);
    if (Math.abs(opts.mode) > 0.001 && opts.velStrength > 0.001) {
      const m = this.mats.absorbVel;
      m.uniforms.uVelocity.value = v.read.texture;
      m.uniforms.uMkMask.value = mkMaskTex;
      m.uniforms.uMode.value = opts.mode;
      m.uniforms.uStrength.value = opts.velStrength;
      m.uniforms.uScrollDir.value = opts.scrollDir;
      (m.uniforms.uMkCenter.value as THREE.Vector2).set(opts.centerX, opts.centerY);
      m.uniforms.uTime.value = this.time;
      m.uniforms.aspect.value = this.aspect;
      m.uniforms.dt.value = opts.dt;
      this.blit(m, v.write, vt);
      v.swap();
    }
    if (opts.deposit > 0.0005 || opts.consume > 0.0005 || opts.decay > 0.001) {
      const m = this.mats.absorbInk;
      m.uniforms.uInk.value = this.ink.read.texture;
      m.uniforms.uMkMask.value = mkMaskTex;
      m.uniforms.uDeposit.value = opts.deposit;
      m.uniforms.uConsume.value = opts.consume;
      m.uniforms.uDecay.value = opts.decay;
      m.uniforms.dt.value = opts.dt;
      this.blit(m, this.ink.write, vt);
      this.ink.swap();
    }
    this.gl.setRenderTarget(null);
  }

  step(dt: number, ambientScale: number, pressureIter: number) {
    const p = params.fluid;
    const v = this.velocity;
    this.time += dt;
    const vt = this.vTexel.set(1 / v.w, 1 / v.h);
    const dyeT = this.dTexel.set(1 / this.dye.w, 1 / this.dye.h);

    // autonomous ambient flow + turbulence
    let m = this.mats.ambient;
    m.uniforms.uVelocity.value = v.read.texture; m.uniforms.uTime.value = this.time;
    m.uniforms.uAmbient.value = p.ambient * ambientScale; m.uniforms.uTurb.value = p.turbulence * ambientScale;
    m.uniforms.aspect.value = this.aspect; m.uniforms.dt.value = dt;
    this.blit(m, v.write, vt); v.swap();

    // vorticity confinement keeps small eddies alive
    m = this.mats.curl; m.uniforms.uVelocity.value = v.read.texture;
    this.blit(m, this.curl, vt);
    m = this.mats.vorticity;
    m.uniforms.uVelocity.value = v.read.texture; m.uniforms.uCurl.value = this.curl.texture;
    m.uniforms.curlStrength.value = p.vorticity; m.uniforms.dt.value = dt;
    this.blit(m, v.write, vt); v.swap();

    // viscosity / diffusion
    if (p.viscosity > 0.001) {
      m = this.mats.viscosity; m.uniforms.k.value = Math.min(p.viscosity, 0.9);
      m.uniforms.uVelocity.value = v.read.texture;
      this.blit(m, v.write, vt); v.swap();
    }

    // projection: divergence -> Jacobi pressure solve -> subtract gradient
    m = this.mats.divergence; m.uniforms.uVelocity.value = v.read.texture;
    this.blit(m, this.divergence, vt);
    m = this.mats.clear; m.uniforms.uTexture.value = this.pressure.read.texture; m.uniforms.value.value = 0.8;
    this.blit(m, this.pressure.write, vt); this.pressure.swap();
    m = this.mats.pressure; m.uniforms.uDivergence.value = this.divergence.texture;
    for (let i = 0; i < pressureIter; i++) {
      m.uniforms.uPressure.value = this.pressure.read.texture;
      this.blit(m, this.pressure.write, vt); this.pressure.swap();
    }
    m = this.mats.gradient;
    m.uniforms.uPressure.value = this.pressure.read.texture; m.uniforms.uVelocity.value = v.read.texture;
    this.blit(m, v.write, vt); v.swap();

    // advect velocity (self) and dye (by velocity)
    m = this.mats.advection;
    m.uniforms.uVelocity.value = v.read.texture; m.uniforms.uSource.value = v.read.texture;
    m.uniforms.dt.value = dt; m.uniforms.dissipation.value = p.velocityDissipation; m.uniforms.maxValue.value = 1000;
    this.blit(m, v.write, vt); v.swap();
    m.uniforms.uVelocity.value = v.read.texture; m.uniforms.uSource.value = this.dye.read.texture;
    m.uniforms.dissipation.value = p.dyeDissipation; m.uniforms.maxValue.value = 1.3;
    this.blit(m, this.dye.write, vt.set(1 / v.w, 1 / v.h)); this.dye.swap();
    m.uniforms.uVelocity.value = v.read.texture; m.uniforms.uSource.value = this.ink.read.texture;
    m.uniforms.dissipation.value = p.inkDissipation; m.uniforms.maxValue.value = 1.25;
    this.blit(m, this.ink.write, vt); this.ink.swap();
    void dyeT;

    this.gl.setRenderTarget(null);
  }

  dispose() {
    this.freeTargets();
    Object.values(this.mats).forEach((m) => m.dispose());
    this.geo.dispose();
  }
}

