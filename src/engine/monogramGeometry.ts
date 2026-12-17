import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type V2 = [number, number];
type V3 = [number, number, number];

interface ShardSpec {
  chassis: V2[];
  armor: V2[];
  core?: V2[];
  origin: V3;
  spin: V3; // [rx, ry, stagger]
}

/** 6 precision-milled interlocking shards forming the MK emblem (zero floating tubes/wires). */
const SHARDS: ShardSpec[] = [
  // 0: M Left Monolith
  {
    chassis: [[-1.68, -0.94], [-1.34, -0.94], [-1.34, 0.94], [-1.52, 0.94], [-1.68, 0.78]],
    armor: [[-1.61, -0.84], [-1.41, -0.84], [-1.41, 0.84], [-1.50, 0.84], [-1.61, 0.73]],
    origin: [-2.55, 0.80, -1.55],
    spin: [0.42, -1.05, 0.0],
  },
  // 1: M Center Chevron Blade + Cyan Core
  {
    chassis: [[-1.40, 0.92], [-1.14, 0.92], [-0.90, 0.24], [-0.66, 0.92], [-0.40, 0.92], [-0.79, -0.22], [-1.01, -0.22]],
    armor: [[-1.32, 0.84], [-1.18, 0.84], [-0.90, 0.08], [-0.62, 0.84], [-0.48, 0.84], [-0.82, -0.14], [-0.98, -0.14]],
    core: [[-1.25, 0.72], [-1.17, 0.72], [-0.90, -0.02], [-0.63, 0.72], [-0.55, 0.72], [-0.85, -0.08], [-0.95, -0.08]],
    origin: [-0.85, 2.05, 0.85],
    spin: [-0.55, 0.78, 0.06],
  },
  // 2: M Right Monolith
  {
    chassis: [[-0.46, -0.94], [-0.14, -0.94], [-0.14, 0.94], [-0.46, 0.94]],
    armor: [[-0.39, -0.84], [-0.21, -0.84], [-0.21, 0.84], [-0.39, 0.84]],
    origin: [-0.15, -1.85, -1.15],
    spin: [0.35, 1.15, 0.10],
  },
  // 3: K Vertical Spine
  {
    chassis: [[0.18, -0.94], [0.50, -0.94], [0.50, 0.94], [0.32, 0.94], [0.18, 0.80]],
    armor: [[0.25, -0.84], [0.43, -0.84], [0.43, 0.84], [0.34, 0.84], [0.25, 0.75]],
    origin: [0.55, 1.90, -1.35],
    spin: [-0.38, -0.92, 0.14],
  },
  // 4: K Upper Kinetic Blade + Cyan Core
  {
    chassis: [[0.42, -0.04], [0.68, -0.04], [1.52, 0.94], [1.18, 0.94], [0.42, 0.14]],
    armor: [[0.49, 0.02], [0.65, 0.02], [1.41, 0.86], [1.21, 0.86], [0.49, 0.12]],
    core: [[0.57, 0.06], [0.64, 0.06], [1.31, 0.79], [1.24, 0.79]],
    origin: [2.65, 1.10, 0.75],
    spin: [0.52, 1.10, 0.18],
  },
  // 5: K Lower Kinetic Blade + Cyan Core
  {
    chassis: [[0.42, -0.10], [1.22, -0.94], [1.58, -0.94], [0.70, 0.06], [0.42, 0.10]],
    armor: [[0.49, -0.08], [1.24, -0.86], [1.47, -0.86], [0.67, 0.00], [0.49, 0.04]],
    core: [[0.57, -0.03], [1.27, -0.79], [1.35, -0.79], [0.65, -0.01]],
    origin: [2.35, -1.55, -0.95],
    spin: [-0.48, -1.12, 0.22],
  },
];

/** Closed polygon with crisp micro-filleted corners (clean bevel sweep, no miter spikes). */
function roundedShape(pts: V2[], r = 0.012): THREE.Shape {
  const s = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const l0 = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]);
    const l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const rr = Math.min(r, 0.25 * l0, 0.25 * l2);
    const a: V2 = [p1[0] + ((p0[0] - p1[0]) / l0) * rr, p1[1] + ((p0[1] - p1[1]) / l0) * rr];
    const b: V2 = [p1[0] + ((p2[0] - p1[0]) / l2) * rr, p1[1] + ((p2[1] - p1[1]) / l2) * rr];
    if (i === 0) s.moveTo(a[0], a[1]);
    else s.lineTo(a[0], a[1]);
    s.quadraticCurveTo(p1[0], p1[1], b[0], b[1]);
  }
  s.closePath();
  return s;
}

/** Longest-edge triangle subdivision for smooth ripples and welded normals. */
function subdivide(pos: Float32Array, maxEdge: number, maxPasses: number): Float32Array {
  let tris = Array.from(pos);
  for (let pass = 0; pass < maxPasses; pass++) {
    const out: number[] = [];
    let split = false;
    for (let i = 0; i < tris.length; i += 9) {
      const v = [
        [tris[i], tris[i + 1], tris[i + 2]],
        [tris[i + 3], tris[i + 4], tris[i + 5]],
        [tris[i + 6], tris[i + 7], tris[i + 8]],
      ];
      const d = [0, 1, 2].map((k) => {
        const a = v[k], b = v[(k + 1) % 3];
        return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      });
      const k = d[1] > d[0] ? (d[2] > d[1] ? 2 : 1) : (d[2] > d[0] ? 2 : 0);
      if (d[k] <= maxEdge) {
        out.push(...v[0], ...v[1], ...v[2]);
        continue;
      }
      split = true;
      const a = v[k], b = v[(k + 1) % 3], c = v[(k + 2) % 3];
      const m = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5];
      out.push(...a, ...m, ...c, ...m, ...b, ...c);
    }
    tris = out;
    if (!split) break;
  }
  return new Float32Array(tris);
}

interface BuiltPart {
  pos: Float32Array;
  norm: Float32Array;
  part: Float32Array;
  origin: Float32Array;
  spin: Float32Array;
}

function buildWeldedPart(
  geo: THREE.BufferGeometry,
  partId: number,
  offsetZ: number,
  originVec: V3,
  spinVec: V3,
): BuiltPart {
  const welded = mergeVertices(geo, 1e-4);
  geo.dispose();
  if (offsetZ !== 0) welded.translate(0, 0, offsetZ);

  // Subtle parabolic Z-crown so specular studio bands sweep across front & back facets
  const posAttr = welded.getAttribute("position");
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const dz = z - 0.16;
    if (Math.abs(dz) > 0.04) {
      const crown = 0.022 * Math.cos(x * 0.85) * Math.sign(dz);
      posAttr.setZ(i, z + crown);
    }
  }
  posAttr.needsUpdate = true;

  welded.computeVertexNormals();
  const flat = welded.toNonIndexed();
  welded.dispose();
  const pos = flat.getAttribute("position").array as Float32Array;
  const norm = flat.getAttribute("normal").array as Float32Array;
  const count = pos.length / 3;
  const part = new Float32Array(count).fill(partId);
  const origin = new Float32Array(count * 3);
  const spin = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    origin[i * 3] = originVec[0];
    origin[i * 3 + 1] = originVec[1];
    origin[i * 3 + 2] = originVec[2];
    spin[i * 3] = spinVec[0];
    spin[i * 3 + 1] = spinVec[1];
    spin[i * 3 + 2] = spinVec[2];
  }
  flat.dispose();
  return { pos, norm, part, origin, spin };
}

/** Multi-part sculpted liquid-titanium MK: 6 interlocking architectural shards with inlaid cyan cores. */
export function buildMonogramGeometry(segments: number): THREE.BufferGeometry {
  const high = segments >= 48;
  const parts: BuiltPart[] = [];
  const maxEdge = high ? 0.13 : 0.19;

  for (const shard of SHARDS) {
    // Part 0: Outer smoked titanium chassis
    const chassisRaw = new THREE.ExtrudeGeometry(roundedShape(shard.chassis, 0.012), {
      depth: 0.32,
      bevelEnabled: true,
      bevelThickness: 0.044,
      bevelSize: 0.030,
      bevelSegments: high ? 4 : 3,
      steps: 2,
      curveSegments: high ? 8 : 5,
    });
    const denseChassis = subdivide(chassisRaw.getAttribute("position").array as Float32Array, maxEdge, 4);
    chassisRaw.dispose();
    const chassisGeo = new THREE.BufferGeometry();
    chassisGeo.setAttribute("position", new THREE.BufferAttribute(denseChassis, 3));
    parts.push(buildWeldedPart(chassisGeo, 0.0, 0, shard.origin, shard.spin));

    // Part 2: Stepped precision-milled raised titanium armor plate
    const armorRaw = new THREE.ExtrudeGeometry(roundedShape(shard.armor, 0.008), {
      depth: 0.39,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.016,
      bevelSegments: high ? 2 : 1,
      steps: 1,
      curveSegments: high ? 6 : 4,
    });
    const denseArmor = subdivide(armorRaw.getAttribute("position").array as Float32Array, maxEdge, 3);
    armorRaw.dispose();
    const armorGeo = new THREE.BufferGeometry();
    armorGeo.setAttribute("position", new THREE.BufferAttribute(denseArmor, 3));
    parts.push(buildWeldedPart(armorGeo, 2.0, -0.035, shard.origin, shard.spin));

    // Part 1: Flush-inlaid bioluminescent cyan core channel (visible on front & back faces)
    if (shard.core) {
      const coreRaw = new THREE.ExtrudeGeometry(roundedShape(shard.core, 0.005), {
        depth: 0.42,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.008,
        bevelSegments: 1,
        steps: 1,
        curveSegments: 4,
      });
      parts.push(buildWeldedPart(coreRaw, 1.0, -0.050, shard.origin, shard.spin));
    }
  }

  const totalFloats = parts.reduce((acc, pt) => acc + pt.pos.length, 0);
  const totalVerts = totalFloats / 3;
  const mergedPos = new Float32Array(totalFloats);
  const mergedNorm = new Float32Array(totalFloats);
  const mergedPart = new Float32Array(totalVerts);
  const mergedOrigin = new Float32Array(totalFloats);
  const mergedSpin = new Float32Array(totalFloats);

  let vOff = 0;
  for (const pt of parts) {
    mergedPos.set(pt.pos, vOff * 3);
    mergedNorm.set(pt.norm, vOff * 3);
    mergedPart.set(pt.part, vOff);
    mergedOrigin.set(pt.origin, vOff * 3);
    mergedSpin.set(pt.spin, vOff * 3);
    vOff += pt.part.length;
  }

  // Center around chassis bounding box so MK stays optically balanced
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < totalVerts; i++) {
    if (mergedPart[i] > 0.5) continue;
    const x = mergedPos[i * 3], y = mergedPos[i * 3 + 1], z = mergedPos[i * 3 + 2];
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  for (let i = 0; i < mergedPos.length; i += 3) {
    mergedPos[i] -= cx;
    mergedPos[i + 1] -= cy;
    mergedPos[i + 2] -= cz;
  }

  const finalGeo = new THREE.BufferGeometry();
  finalGeo.setAttribute("position", new THREE.BufferAttribute(mergedPos, 3));
  finalGeo.setAttribute("normal", new THREE.BufferAttribute(mergedNorm, 3));
  finalGeo.setAttribute("aPart", new THREE.BufferAttribute(mergedPart, 1));
  finalGeo.setAttribute("aOrigin", new THREE.BufferAttribute(mergedOrigin, 3));
  finalGeo.setAttribute("aSpin", new THREE.BufferAttribute(mergedSpin, 3));
  finalGeo.computeBoundingBox();
  finalGeo.computeBoundingSphere();
  return finalGeo;
}
