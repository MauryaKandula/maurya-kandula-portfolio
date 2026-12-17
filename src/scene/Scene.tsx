/* eslint-disable react-hooks/immutability -- this file is an imperative GPU render loop; uniforms/springs/camera are mutated per frame by design. */
"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { FluidSim, supportsFluid } from "@/engine/FluidSim";
import { buildMonogramGeometry } from "@/engine/monogramGeometry";
import { compositeFrag, compositeVert, mkMaskFrag, mkMaskVert, monoFrag, monoVert } from "@/engine/shaders/display";
import { onTick, clock } from "@/engine/clock";
import { MOTION } from "@/engine/motionConfig";
import { params } from "@/engine/params";
import { signal, state } from "@/engine/state";
import { QualityController, TIERS, initialTier, type Tier } from "@/engine/quality";
import { Spring } from "@/engine/spring";

const FOV = 34;
const CAM_Z = 7.5;
const BLUE: [number, number, number] = [0.0, 0.34, 1.0];
const CYAN: [number, number, number] = [0.0, 0.85, 1.0];
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const smooth = (x: number) => x * x * (3 - 2 * x);

declare global { interface Window { __MZ__?: Record<string, unknown> } }

function makeMaskRT(w: number, h: number) {
  return new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: true,
    stencilBuffer: false,
  });
}

export default function Scene({ onFail, subdued = false }: { onFail: (why: string) => void; subdued?: boolean }) {
  const gl = useThree((r) => r.gl);
  const cameraRef = useRef<THREE.Camera | null>(null);
  const advance = useThree((r) => r.advance);
  const setDpr = useThree((r) => r.setDpr);
  const sim = useRef<FluidSim | null>(null);
  const mkMask = useRef<THREE.WebGLRenderTarget | null>(null);
  const qc = useRef<QualityController | null>(null);
  const tierRef = useRef<Tier>(TIERS.high);
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const spatial = useMemo(() => ({
    ray: new THREE.Raycaster(),
    pointer: new THREE.Vector2(),
    box: new THREE.Box3(),
    point: new THREE.Vector3(),
    rayPoint: new THREE.Vector3(),
  }), []);
  const frozen = useRef(0);
  const prevPtr = useRef({ x: 0.5, y: 0.5 });
  const [springs] = useState(() => ({
    rx: new Spring(0, 0, MOTION.monogram.rotK, MOTION.monogram.rotC),
    ry: new Spring(0, 0, MOTION.monogram.rotK, MOTION.monogram.rotC),
    px: new Spring(0, 0, MOTION.monogram.ptrK, MOTION.monogram.ptrC),
    py: new Spring(0, 0, MOTION.monogram.ptrK, MOTION.monogram.ptrC),
    inspect: new Spring(0, 0, 66, 16),
    wave: new Spring(),
    current: { previous: 0, hold: 0, peak: 0, dir: 1, prevAbsorb: 0, inkTimer: 0, cueAt: -10, peaked: false, autoYaw: 0, reformHold: 0, lastReset: 0 },
    night: new Spring(0, 0, 12, 7),
    force: new Spring(0, 0, MOTION.monogram.forceK, MOTION.monogram.forceC),
    subdued: new Spring(subdued ? 1 : 0, subdued ? 1 : 0, 28, 11),
    ax: new Spring(0.74, 0.74, 36, 12),
    ay: new Spring(0.50, 0.50, 36, 12),
    ah: new Spring(0.45, 0.45, 36, 12),
    az: new Spring(0, 0, 36, 12),
    ayaw: new Spring(-0.14, -0.14, 32, 11),
    apitch: new Spring(0, 0, 32, 11),
    afog: new Spring(0, 0, 28, 10),
    alight: new Spring(1, 1, 28, 10),
    arim: new Spring(1, 1, 28, 10),
  }));
  const clickAge = useRef(99);
  const clickPos = useRef(new THREE.Vector2());
  const burstDone = useRef(0);

  const geometry = useMemo(() => buildMonogramGeometry(TIERS[initialTier()].segments), []);
  const bgMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: compositeVert, fragmentShader: compositeFrag, depthTest: false, depthWrite: false,
    uniforms: {
      uDye: { value: null }, uVel: { value: null }, uInk: { value: null },
      uRes: { value: new THREE.Vector2(1, 1) }, uDyeTexel: { value: new THREE.Vector2(0.001, 0.001) }, uInkTexel: { value: new THREE.Vector2(0.003, 0.005) },
      uTime: { value: 0 }, uBloom: { value: 0.6 }, uRefr: { value: 1 }, uRefl: { value: 1 }, uScroll: { value: 0 }, uDepth: { value: 0 }, uDive: { value: 1 }, uScatter: { value: 1 }, uSediment: { value: 0 }, uCaustic: { value: 0 }, uBackdrop: { value: 1 }, uWave: { value: 1 }, uAbsorb: { value: 0 }, uMono: { value: new THREE.Vector2(0.7, 0.5) },
      uLightAngle: { value: 0 }, uLightPower: { value: 1 }, uAccent: { value: new THREE.Color(0.0, 0.75, 1.0) },
    },
  }), []);
  const monoMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: monoVert, fragmentShader: monoFrag, transparent: true, depthWrite: true,
    uniforms: {
      uTime: { value: 0 }, uLiquid: { value: 0 }, uScrollDir: { value: 1 }, uForm: { value: 0 }, uDeform: { value: 1 }, uScroll: { value: 0 }, uDepth: { value: 0 }, uIntroSweep: { value: 1 },
      uFogFactor: { value: 0 }, uAnchorLight: { value: 1 }, uRimBoost: { value: 1 },
      uPointer: { value: new THREE.Vector3() }, uPointerForce: { value: 0 }, uClick: { value: new THREE.Vector3(0, 0, -1) }, uRipple: { value: 1 },
      uDye: { value: null }, uVel: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uRefl: { value: 1 }, uRefr: { value: 1 }, uBloom: { value: 0.6 },
      uLightAngle: { value: 0 }, uLightPower: { value: 1 }, uAccent: { value: new THREE.Color(0.0, 0.75, 1.0) },
    },
  }), []);
  const maskMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: mkMaskVert, fragmentShader: mkMaskFrag, depthTest: true, depthWrite: true,
    uniforms: {
      uVel: { value: null }, uTime: { value: 0 }, uLiquid: { value: 0 }, uScrollDir: { value: 1 }, uForm: { value: 1 }, uDeform: { value: 1 }, uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector3() }, uPointerForce: { value: 0 }, uClick: { value: new THREE.Vector3(0, 0, -1) }, uRipple: { value: 1 },
    },
  }), []);
  const maskRig = useMemo(() => {
    const s = new THREE.Scene();
    const grp = new THREE.Group();
    const m = new THREE.Mesh(geometry, maskMat);
    m.frustumCulled = false;
    grp.add(m);
    s.add(grp);
    return { scene: s, group: grp };
  }, [geometry, maskMat]);
  const bgGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    return g;
  }, []);

  // unified clock -> R3F (frameloop="never")
  useEffect(() => onTick(() => {
    if (!state.reduced || frozen.current > 0) advance(clock.t);
  }, 100), [advance]);

  const reduced = state.reduced;
  const viewportSize = useThree((r) => r.size);
  useEffect(() => {
    if (reduced) frozen.current = 6;
  }, [viewportSize, reduced, subdued]);

  useEffect(() => {
    state.sculpture.hit = (x, y) => {
      if (!mesh.current || !cameraRef.current || subdued || !state.ocean.interactive) return false;
      if (monoMat.uniforms.uLiquid.value > 0.72) return false;
      spatial.pointer.set((x / window.innerWidth) * 2 - 1, 1 - (y / window.innerHeight) * 2);
      spatial.ray.setFromCamera(spatial.pointer, cameraRef.current);
      return spatial.ray.intersectObject(mesh.current, false).length > 0;
    };
    return () => { state.sculpture.hit = null; };
  }, [spatial, subdued, monoMat]);

  // simulation lifecycle
  useEffect(() => {
    if (!supportsFluid(gl)) { onFail("Float framebuffers unavailable"); return; }
    const name = state.reduced ? "low" : initialTier();
    const tier = TIERS[name];
    tierRef.current = tier; state.tier = name;
    const aspect = window.innerWidth / window.innerHeight;
    const fluidSim = new FluidSim(gl, tier.sim, tier.dye, aspect);
    sim.current = fluidSim;
    mkMask.current = makeMaskRT(fluidSim.velocity.w, fluidSim.velocity.h);
    setDpr(Math.min(window.devicePixelRatio, tier.dpr));
    qc.current = new QualityController(name, (t) => {
      tierRef.current = t;
      sim.current?.resize(t.sim, t.dye, window.innerWidth / window.innerHeight);
      if (sim.current && mkMask.current && (mkMask.current.width !== sim.current.velocity.w || mkMask.current.height !== sim.current.velocity.h)) {
        mkMask.current.dispose();
        mkMask.current = makeMaskRT(sim.current.velocity.w, sim.current.velocity.h);
      }
      setDpr(Math.min(window.devicePixelRatio, t.dpr) * params.render.resolutionScale);
    });
    const onLost = (e: Event) => { e.preventDefault(); onFail("WebGL context lost"); };
    gl.domElement.addEventListener("webglcontextlost", onLost);

    if (state.reduced) {
      const s = sim.current;
      for (let i = 0; i < 7; i++) s.splat({ x: rand(0.2, 0.9), y: rand(0.2, 0.8), dx: rand(-300, 300), dy: rand(-300, 300), color: i % 2 ? BLUE : CYAN, radius: rand(0.1, 0.2) });
      for (let i = 0; i < 90; i++) s.step(1 / 60, 1, 8);
      frozen.current = 6;
      state.form = 1; state.intro = 1; state.sweep = 1;
    }
    return () => {
      gl.domElement.removeEventListener("webglcontextlost", onLost);
      sim.current?.dispose(); sim.current = null;
      mkMask.current?.dispose(); mkMask.current = null;
      geometry.dispose(); bgMat.dispose(); monoMat.dispose(); maskMat.dispose(); bgGeo.dispose();
    };
  }, [gl, setDpr, onFail, geometry, bgMat, monoMat, maskMat, bgGeo, reduced]);

  useFrame(({ camera, size }) => {
    const s = sim.current;
    if (!s) return;
    cameraRef.current = camera;
    const dt = clock.dt;
    const t = clock.t;
    const P = params;
    const ptr = state.pointer;
    const aspect = size.width / size.height;

    if (state.reduced) {
      if (frozen.current <= 0) { gl.setRenderTarget(null); return; }
      frozen.current--;
    }

    // ---- camera / scroll / MK placement --------------------------------------------
    springs.subdued.target = subdued ? 1 : 0;
    const sub = springs.subdued.step(dt);
    const pS = state.scroll.smooth;
    const move = P.camera.movement;
    const intro = state.intro;
    const introE = smooth(Math.max(0, Math.min(1, (intro - 0.64) / 0.34)));
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(
      (ptr.x - 0.5) * MOTION.camera.parallax * move,
      (ptr.y - 0.5) * 0.22 * move + pS * -0.45 * move,
      CAM_Z + (1 - introE) * 2.8 - smooth(Math.min(pS * 2.0, 1)) * 1.3 * move + sub * 1.8,
    );
    cam.fov = FOV + (1 - introE) * 8 + pS * 6 * move;
    cam.updateProjectionMatrix();
    cam.lookAt(0, pS * -0.3 * move, 0);
    cam.updateMatrixWorld();

    const halfH = Math.tan((FOV * Math.PI) / 360) * CAM_Z;
    const halfW = halfH * aspect;
    const g = group.current!;
    const wide = size.width > 960;
    const top = Math.min(74, size.height * 0.14);
    const stageH = Math.min(size.width * 0.48, size.height * 0.24);
    const sc = wide ? Math.min(0.87, halfW * 0.25) : (stageH / size.height) * halfH * 0.74;
    const away = Math.max(sub * 0.85, smooth(Math.min(Math.max((pS - 0.04) * 1.9, 0), 1)));
    g.scale.setScalar(sc * (1 - away * 0.24) * (1 + (1 - introE) * 0.34));
    g.position.set(
      (wide ? halfW * 0.44 * introE : 0) + (wide ? away * halfW * 0.08 : 0),
      wide ? away * halfH * 0.06 : halfH * (1 - (2 * top + stageH) / size.height + away * 0.14) * introE,
      -away * 2.1,
    );

    let anchorX = 0.74, anchorY = 0.50, anchorHeight = 0.45, anchorDepth = 0;
    let anchorYaw = -0.14, anchorPitch = 0, fogFactor = 0, anchorLight = 1, rimBoost = 1;
    if (!subdued && !state.reduced) {
      const o = state.ocean;
      springs.ax.target = o.x;
      springs.ay.target = o.y;
      springs.ah.target = o.height;
      springs.az.target = o.depth;
      springs.ayaw.target = o.yawBias;
      springs.apitch.target = o.pitchBias;
      springs.afog.target = o.fogFactor;
      springs.alight.target = o.lightScale;
      springs.arim.target = o.rimBoost;

      if (o.snap && springs.current.prevAbsorb >= 0.78) {
        springs.ax.x = o.x; springs.ax.v = 0;
        springs.ay.x = o.y; springs.ay.v = 0;
        springs.ah.x = o.height; springs.ah.v = 0;
        springs.az.x = o.depth; springs.az.v = 0;
        springs.ayaw.x = o.yawBias; springs.ayaw.v = 0;
        springs.apitch.x = o.pitchBias; springs.apitch.v = 0;
        springs.afog.x = o.fogFactor; springs.afog.v = 0;
        springs.alight.x = o.lightScale; springs.alight.v = 0;
        springs.arim.x = o.rimBoost; springs.arim.v = 0;
        o.snap = false;
      }

      anchorX = springs.ax.step(dt);
      anchorY = springs.ay.step(dt);
      anchorHeight = springs.ah.step(dt);
      anchorDepth = springs.az.step(dt);
      anchorYaw = springs.ayaw.step(dt);
      anchorPitch = springs.apitch.step(dt);
      fogFactor = springs.afog.step(dt);
      anchorLight = springs.alight.step(dt);
      rimBoost = springs.arim.step(dt);

      const safeNx = wide ? THREE.MathUtils.clamp(anchorX, 0.08, 0.92) : anchorX;
      const safeNy = wide ? THREE.MathUtils.clamp(anchorY, 0.14, 0.86) : anchorY;
      const edgePad = wide ? Math.min(safeNx, 1 - safeNx) : 0.5;
      const safeHeight = wide ? Math.min(anchorHeight, Math.max(0.08, aspect * edgePad * 0.84)) : anchorHeight;
      anchorX = safeNx; anchorY = safeNy; anchorHeight = safeHeight;

      spatial.rayPoint.set((safeNx * 2 - 1) * introE, (1 - safeNy * 2) * introE, 0.5).unproject(cam).sub(cam.position).normalize();
      const distance = (anchorDepth - cam.position.z) / spatial.rayPoint.z;
      g.position.copy(cam.position).addScaledVector(spatial.rayPoint, distance);
      const viewHeight = 2 * Math.tan(cam.fov * Math.PI / 360) * (cam.position.z - anchorDepth);
      if (!geometry.boundingBox) geometry.computeBoundingBox();
      const gh = geometry.boundingBox!.max.y - geometry.boundingBox!.min.y;
      g.scale.setScalar(viewHeight * safeHeight / gh * (1 + (1 - introE) * 0.2));
    }

    const drag = state.sculpture;
    if (drag.resetTick !== springs.current.lastReset) {
      springs.current.lastReset = drag.resetTick;
      springs.current.autoYaw = 0;
    }
    const lastLiquid = springs.current.prevAbsorb;
    if (lastLiquid > 0.65) {
      springs.current.autoYaw = 0;
      springs.current.reformHold = 0.45;
      if (lastLiquid >= 0.95) {
        springs.ry.x = 0;
        springs.ry.v = 0;
      }
    } else if (intro < 0.99) {
      springs.current.autoYaw = 0;
    } else if (lastLiquid < 0.03) {
      springs.current.reformHold = Math.max(0, springs.current.reformHold - dt);
    }
    if (!drag.active && !subdued && !state.reduced && !document.hidden && lastLiquid < 0.03 && intro >= 0.99 && state.sweep >= 0.98 && springs.current.reformHold <= 0) {
      springs.current.autoYaw += P.ocean.autoSpinRate * dt;
    }
    springs.night.target = state.night ? 1 : 0;
    const night = springs.night.step(dt);
    springs.ry.target = springs.current.autoYaw + anchorYaw * introE + (ptr.x - 0.5) * 0.42 * move;
    springs.rx.target = anchorPitch * introE - (ptr.y - 0.5) * 0.26 * move + Math.sin(t * 0.42) * P.ocean.breatheAmp;
    if (!drag.active) {
      drag.vx *= Math.exp(-P.ocean.inertia * dt); drag.vy *= Math.exp(-P.ocean.inertia * dt);
      drag.yaw = (drag.yaw + drag.vx * dt) * Math.exp(-P.ocean.returnRate * dt);
      drag.pitch = (drag.pitch + drag.vy * dt) * Math.exp(-P.ocean.returnRate * dt);
    }
    drag.pitch = THREE.MathUtils.clamp(drag.pitch, -P.ocean.tiltLimit, P.ocean.tiltLimit);
    springs.inspect.target = drag.yaw;
    const turn = springs.inspect.step(dt);
    g.rotation.set(springs.rx.step(dt) + drag.pitch, springs.ry.step(dt) + turn - (1 - introE) * 0.62, 0);
    g.updateWorldMatrix(true, true);

    spatial.box.setFromObject(g);
    let left = Infinity, topPx = Infinity, right = -Infinity, bottom = -Infinity;
    for (let i = 0; i < 8; i++) {
      const v = spatial.point.set(i & 1 ? spatial.box.max.x : spatial.box.min.x, i & 2 ? spatial.box.max.y : spatial.box.min.y, i & 4 ? spatial.box.max.z : spatial.box.min.z).project(cam);
      const x = (v.x + 1) * size.width * 0.5, y = (1 - v.y) * size.height * 0.5;
      left = Math.min(left, x); topPx = Math.min(topPx, y); right = Math.max(right, x); bottom = Math.max(bottom, y);
    }
    Object.assign(drag, { left, top: topPx, width: right - left, height: bottom - topPx });

    springs.force.target = ptr.seen ? Math.min(ptr.speed / 1.4, 1) * 0.68 + 0.16 : 0;
    const force = springs.force.step(dt);
    const wx = (ptr.x * 2 - 1) * halfW, wy = (ptr.y * 2 - 1) * halfH;
    const lx = (wx - g.position.x) / g.scale.x, ly = (wy - g.position.y) / g.scale.x;
    springs.px.target = lx; springs.py.target = ly;
    const ptrX = springs.px.step(dt), ptrY = springs.py.step(dt);

    // ---- absorption state control ---------------------------------------------------
    const { wave, current } = springs;
    const cfg = P.ocean;
    const scrollDelta = window.scrollY - current.previous;
    const speed = Math.abs(scrollDelta) / Math.max(1, dt * 1000);
    current.previous = window.scrollY;
    if (Math.abs(scrollDelta) > 0.5) current.dir = Math.sign(scrollDelta);
    current.hold -= dt;
    if (speed > 0.01) {
      current.peak = Math.max(current.peak * Math.exp(-dt * 5), Math.min(1, Math.sqrt(speed / cfg.waveSpeed)));
      current.hold = cfg.waveHold;
    } else if (current.hold <= 0) {
      current.peak = 0;
    }
    const grip = drag.active ? cfg.dragFlow * Math.min(1, Math.hypot(drag.vx, drag.vy) / 3) : 0;
    wave.target = subdued || state.reduced ? 0 : Math.max(grip, current.peak * cfg.waveStrength);
    const rate = wave.target > wave.x ? cfg.waveAttack : cfg.waveRelease;
    wave.k = rate * rate;
    wave.c = 2 * rate;
    if (state.reduced) wave.x = wave.v = 0;
    const absorption = THREE.MathUtils.clamp(wave.step(dt), 0, 1);
    const dAbsorb = absorption - current.prevAbsorb;
    current.prevAbsorb = absorption;
    state.ocean.absorption = absorption;
    if (absorption > 0.02) current.inkTimer = 3.0;
    else current.inkTimer = Math.max(0, current.inkTimer - dt);

    if (!subdued && !state.reduced && t - current.cueAt > 1.1) {
      if (dAbsorb > 0.002 && absorption > 0.18 && !current.peaked) {
        current.peaked = true;
        current.cueAt = t;
        signal("dissolve");
      } else if (dAbsorb < -0.002 && absorption < 0.6 && current.peaked) {
        current.peaked = false;
        current.cueAt = t;
        signal("reconstruct");
      }
    }

    // ---- input -> fluid ------------------------------------------------------------
    const dx = ptr.x - prevPtr.current.x, dy = ptr.y - prevPtr.current.y;
    prevPtr.current.x = ptr.x; prevPtr.current.y = ptr.y;
    const sp = Math.hypot(dx * aspect, dy) / dt;
    ptr.speed += (sp - ptr.speed) * Math.min(1, dt * 12);
    if (ptr.seen && !state.reduced && (Math.abs(dx) + Math.abs(dy)) > 1e-5) {
      const k = Math.min(ptr.speed / 2.2, 1);
      const col = [BLUE[0] + (CYAN[0] - BLUE[0]) * k, BLUE[1] + (CYAN[1] - BLUE[1]) * k, BLUE[2] + (CYAN[2] - BLUE[2]) * k].map((c) => c * (0.045 + 0.16 * k) * P.fluid.pointerInfluence) as [number, number, number];
      s.splat({ x: ptr.x, y: ptr.y, dx: dx * 3400 * P.fluid.pointerInfluence, dy: dy * 3400 * P.fluid.pointerInfluence, color: col, radius: P.fluid.splatRadius * (0.85 + k * 0.55) });
    }
    while (state.clicks.length) {
      const c = state.clicks.shift()!;
      const n = 16, I = P.fluid.rippleIntensity;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        s.splat({ x: c.x + Math.cos(a) * 0.012 / aspect * 2, y: c.y + Math.sin(a) * 0.012, dx: Math.cos(a) * 900 * I, dy: Math.sin(a) * 900 * I, color: i % 2 ? CYAN.map((v) => v * 0.35 * I) as [number, number, number] : BLUE.map((v) => v * 0.4 * I) as [number, number, number], radius: 0.07 });
      }
      s.splat({ x: c.x, y: c.y, dx: 0, dy: 0, color: [0.1 * I, 0.6 * I, 1.0 * I], radius: 0.12 });
      clickAge.current = 0; clickPos.current.set(c.px, c.py);
    }
    clickAge.current += dt;

    if (state.intro < 0.03) burstDone.current = 0;
    if (state.intro > 0.04 && burstDone.current === 0 && !state.reduced) {
      burstDone.current = 1;
      const cx = group.current ? 0.5 + (group.current.position.x / halfW) * 0.5 : 0.74;
      const cy = group.current ? 0.5 + (group.current.position.y / halfH) * 0.5 : 0.50;
      const shardDirs: [number, number][] = [
        [-1.52, 0.58], [-0.52, 0.98], [-0.16, -0.96],
        [0.24, 0.94], [1.56, 0.64], [1.42, -0.88],
      ];
      for (let i = 0; i < shardDirs.length; i++) {
        const [ox, oy] = shardDirs[i];
        const len = Math.max(0.001, Math.hypot(ox, oy));
        const ux = ox / len, uy = oy / len;
        s.splat({
          x: THREE.MathUtils.clamp(cx + (ux * 0.24) / aspect, 0.04, 0.96),
          y: THREE.MathUtils.clamp(cy + uy * 0.24, 0.04, 0.96),
          dx: -ux * 920,
          dy: -uy * 920,
          color: (i % 2 ? CYAN : BLUE).map((v) => v * 0.58) as [number, number, number],
          radius: 0.12,
        });
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r = 0.20;
        const tx = -Math.sin(a) * 280, ty = Math.cos(a) * 280;
        s.splat({
          x: cx + Math.cos(a) * r / aspect,
          y: cy + Math.sin(a) * r,
          dx: -Math.cos(a) * 760 + tx,
          dy: -Math.sin(a) * 760 + ty,
          color: (i % 3 ? BLUE : CYAN).map((v) => v * 0.44) as [number, number, number],
          radius: 0.10,
        });
      }
    }
    const sv = state.scroll.velocity;
    if (!state.reduced && Math.abs(sv) > 0.25) {
      for (let i = 0; i < 2; i++) s.splat({ x: rand(0.05, 0.95), y: rand(0.3, 0.7), dx: rand(-60, 60), dy: -Math.sign(sv) * Math.min(Math.abs(sv), 3) * 380, color: BLUE.map((v) => v * 0.28) as [number, number, number], radius: 0.13 });
    }
    if (!state.reduced) {
      const ph = t * 0.18;
      const mx = group.current ? 0.5 + (group.current.position.x / (Math.tan((FOV * Math.PI) / 360) * CAM_Z * aspect)) * 0.5 : 0.72;
      for (let i = 0; i < 2; i++) {
        const a = ph + i * Math.PI;
        s.splat({ x: mx + Math.cos(a * 1.2) * 0.14 / aspect * 1.6, y: 0.5 + Math.sin(a) * 0.18, dx: Math.cos(a + 1.2) * 52 * P.fluid.ambient, dy: Math.sin(a + 1.2) * 52 * P.fluid.ambient, color: (i ? CYAN : BLUE).map((v) => v * 0.045 * P.fluid.ambient) as [number, number, number], radius: 0.09 });
      }
    }

    // ---- coordinated MK silhouette mask + fluid absorption/convergence -------------
    const form = state.form;
    const shaderTime = t * (11.5 / MOTION.ambient.deformationCycleSec) / Math.max(0.25, P.animation.duration);
    const clickX = (clickPos.current.x * 2 - 1) * halfW / g.scale.x - g.position.x / g.scale.x;
    const clickY = (clickPos.current.y * 2 - 1) * halfH / g.scale.x - g.position.y / g.scale.x;
    const clickZ = clickAge.current > 6 ? -1 : clickAge.current;
    const projX = 0.5 + (g.position.x / halfW) * 0.5, projY = 0.5 + (g.position.y / halfH) * 0.5;

    if (!state.reduced && mkMask.current && (absorption > 0.005 || current.inkTimer > 0)) {
      maskRig.group.position.copy(g.position);
      maskRig.group.rotation.copy(g.rotation);
      maskRig.group.scale.copy(g.scale);
      const mku = maskMat.uniforms;
      mku.uVel.value = s.velocity.read.texture;
      mku.uTime.value = shaderTime;
      mku.uLiquid.value = absorption;
      mku.uScrollDir.value = current.dir;
      mku.uForm.value = form;
      mku.uDeform.value = P.geometry.deformation;
      mku.uScroll.value = pS;
      (mku.uPointer.value as THREE.Vector3).set(ptrX, ptrY, 0);
      mku.uPointerForce.value = force;
      (mku.uClick.value as THREE.Vector3).set(clickX, clickY, clickZ);
      mku.uRipple.value = P.fluid.rippleIntensity;

      const prevAutoClear = gl.autoClear;
      gl.autoClear = true;
      gl.setRenderTarget(mkMask.current);
      gl.setClearColor(0x000000, 0);
      gl.clear();
      gl.render(maskRig.scene, cam);
      gl.setRenderTarget(null);
      gl.autoClear = prevAutoClear;

      const dissolving = dAbsorb > 0.001 || (absorption > 0.15 && wave.target >= absorption - 0.05);
      const reconstructing = !dissolving && (dAbsorb < -0.001 || current.inkTimer > 0);
      const mode = dissolving ? 1 : reconstructing ? -1 : 0;
      const velStrength = dissolving ? Math.min(1, absorption * 1.15) : reconstructing ? Math.min(1, (1 - absorption) * 0.85 + 0.15) : 0;
      const deposit = dissolving ? Math.max(0, dAbsorb * 24) + absorption * 0.35 : 0;
      const consume = reconstructing ? Math.max(0, -dAbsorb * 20) + (1 - absorption) * 0.85 : 0;
      s.applyAbsorption(mkMask.current.texture, {
        mode,
        velStrength,
        scrollDir: current.dir,
        centerX: projX,
        centerY: projY,
        deposit,
        consume,
        decay: absorption < 0.03 ? 1.8 : 0.22,
        dt,
      });
    }

    s.step(dt, state.reduced ? 0 : 1, tierRef.current.pressureIter + Math.round((P.fluid.pressureIterations - 18) * 0.5));

    // ---- uniforms & mesh visibility ------------------------------------------------
    const lightAngle = t * 0.06 + pS * 1.4;
    const accent = bgMat.uniforms.uAccent.value as THREE.Color;
    accent.setRGB(0.0 + pS * 0.22, 0.75 - pS * 0.3, 1.0).multiplyScalar(1 - sub * 0.28);
    const dye = s.dye.read.texture;
    const lightPower = P.look.lighting * (1 - sub * 0.38);

    const bu = bgMat.uniforms;
    bu.uCaustic.value = P.ocean.caustics * (1 - sub * 0.7);
    bu.uDive.value = intro;
    bu.uScatter.value = P.look.scatter * (1 - sub * 0.64) * (1 - night * 0.84);
    bu.uSediment.value = tierRef.current.name === "minimal" ? 0 : P.look.sediment + night * 1.4;
    bu.uBackdrop.value = P.look.backdrop * (1 - night * 0.65);
    bu.uWave.value = P.look.wave * (1 - 0.65 * away);
    bu.uAbsorb.value = absorption;
    bu.uDye.value = dye; bu.uVel.value = s.velocity.read.texture; bu.uInk.value = s.ink.read.texture;
    bu.uRes.value.set(size.width, size.height); bu.uDyeTexel.value.set(1 / s.dye.w, 1 / s.dye.h);
    bu.uInkTexel.value.set(1 / s.ink.w, 1 / s.ink.h);
    bu.uTime.value = t; bu.uBloom.value = P.look.bloom * (1 - sub * 0.25); bu.uRefr.value = P.look.refraction; bu.uRefl.value = P.look.reflection;
    bu.uScroll.value = pS; bu.uDepth.value = pS; bu.uMono.value.set(projX, projY); bu.uLightAngle.value = lightAngle; bu.uLightPower.value = lightPower;

    const mu = monoMat.uniforms;
    mu.uLiquid.value = absorption;
    mu.uScrollDir.value = current.dir;
    mu.uTime.value = shaderTime;
    mu.uForm.value = form;
    mu.uDeform.value = P.geometry.deformation;
    mu.uScroll.value = pS;
    mu.uDepth.value = pS;
    mu.uIntroSweep.value = state.sweep;
    mu.uFogFactor.value = fogFactor;
    mu.uAnchorLight.value = anchorLight;
    mu.uRimBoost.value = rimBoost;
    (mu.uPointer.value as THREE.Vector3).set(ptrX, ptrY, 0);
    mu.uPointerForce.value = force;
    (mu.uClick.value as THREE.Vector3).set(clickX, clickY, clickZ);
    mu.uRipple.value = P.fluid.rippleIntensity;
    mu.uDye.value = dye;
    mu.uVel.value = s.velocity.read.texture;
    mu.uRes.value.set(size.width * gl.getPixelRatio(), size.height * gl.getPixelRatio());
    mu.uRefl.value = P.look.reflection * (1 - sub * 0.3);
    mu.uRefr.value = P.look.refraction;
    mu.uBloom.value = P.look.bloom * (1 - sub * 0.35);
    mu.uLightAngle.value = lightAngle;
    mu.uLightPower.value = lightPower * (1 + 0.08 * Math.sin(springs.current.autoYaw + t * 0.32));
    (mu.uAccent.value as THREE.Color).copy(accent);

    const meshVis = intro > 0.03 && absorption < 0.90;
    g.visible = intro > 0.03;
    if (mesh.current) {
      mesh.current.visible = meshVis;
      monoMat.depthWrite = absorption < 0.35;
    }

    // ---- adaptive quality ----------------------------------------------------------
    const baseDpr = tierRef.current.name === "high" ? Math.max(window.devicePixelRatio, 1.5) : window.devicePixelRatio;
    const want = Math.min(baseDpr, tierRef.current.dpr) * P.render.resolutionScale;
    if (Math.abs(gl.getPixelRatio() - want) > 0.01) setDpr(want);
    s.resize(tierRef.current.sim, tierRef.current.dye, aspect);
    if (mkMask.current && (mkMask.current.width !== s.velocity.w || mkMask.current.height !== s.velocity.h)) {
      mkMask.current.dispose();
      mkMask.current = makeMaskRT(s.velocity.w, s.velocity.h);
    }
    if (!state.reduced) qc.current?.push(dt * 1000);
    const absorptionPhase = absorption <= 0.02 ? "solid" : absorption >= 0.90 ? "absorbed" : dAbsorb >= 0 ? "eroding" : "reconstructing";
    const depthZone = pS < 0.15 ? "SURFACE" : pS < 0.35 ? "TWILIGHT" : pS < 0.60 ? "MIDNIGHT" : pS < 0.85 ? "ABYSS" : "HADAL CORE";
    if (typeof window !== "undefined") {
      window.__MZ__ = {
        fps: state.fps, frameMs: state.frameMs, tier: state.tier, dpr: gl.getPixelRatio(),
        form, intro, sweep: state.sweep, liquid: absorption, absorption, meshVisible: meshVis, absorptionPhase,
        depthZone,
        anchor: {
          id: state.ocean.anchorId,
          mode: state.ocean.mode,
          interactive: state.ocean.interactive,
          x: anchorX,
          y: anchorY,
          height: anchorHeight,
          depth: anchorDepth,
          fogFactor,
          lightScale: anchorLight,
          availW: state.ocean.availW,
        },
        autoSpinRate: P.ocean.autoSpinRate, autoYaw: springs.current.autoYaw,
        rotationY: g.rotation.y, rotationX: g.rotation.x,
        sculpture: { x: g.position.x, y: g.position.y, z: g.position.z, width: drag.width, height: drag.height, left: drag.left, top: drag.top, held: drag.active },
        scrollSmooth: pS, drawCalls: gl.info.render.calls, geometries: gl.info.memory.geometries, textures: gl.info.memory.textures,
        simRes: [s.velocity.w, s.velocity.h], dyeRes: [s.dye.w, s.dye.h],
      };
    }
  });

  return (
    <>
      <mesh geometry={bgGeo} material={bgMat} frustumCulled={false} renderOrder={-10} />
      <group ref={group}>
        <mesh ref={mesh} geometry={geometry} material={monoMat} frustumCulled={false} />
      </group>
    </>
  );
}
