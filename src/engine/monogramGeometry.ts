import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type V2 = [number, number];
type V3 = [number, number, number];

/** Uniform-thickness (0.27) architectural outlines from the original approved MK sculpture (b6ee05c / f1ee7ae). */
const M_OUTLINE: V2[] = [
  [-1.66, -0.92], [-1.39, -0.92], [-1.39, 0.42], [-1.02, -0.32], [-0.82, -0.32], [-0.45, 0.42],
  [-0.45, -0.92], [-0.18, -0.92], [-0.18, 0.92], [-0.5, 0.92], [-0.92, 0.08], [-1.34, 0.92], [-1.66, 0.92],
];
const K_OUTLINE: V2[] = [
  [0.22, -0.92], [0.49, -0.92], [0.49, -0.07], [1.17, -0.92], [1.52, -0.92], [0.75, 0.04],
  [1.46, 0.92], [1.11, 0.92], [0.49, 0.15], [0.49, 0.92], [0.22, 0.92],
];

/** Closed polygon with every corner rounded by a small quadratic fillet (smooth bevel sweep, no miter spikes). */
function roundedShape(pts: V2[], r = 0.028): THREE.Shape {
  const s = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
    const l0 = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]);
    const l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const rr = Math.min(r, 0.25 * l0, 0.25 * l2);
    const a: V2 = [p1[0] + ((p0[0] - p1[0]) / l0) * rr, p1[1] + ((p0[1] - p1[1]) / l0) * rr];
    const b: V2 = [p1[0] + ((p2[0] - p1[0]) / l2) * rr, p1[1] + ((p2[1] - p1[1]) / l2) * rr];
    if (i === 0) s.moveTo(a[0], a[1]); else s.lineTo(a[0], a[1]);
    s.quadraticCurveTo(p1[0], p1[1], b[0], b[1]);
  }
  s.closePath();
  return s;
}

/** Longest-edge triangle subdivision for clean vertex-level ripples and smooth welded normals. */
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

function buildWatertightLetter(outline: V2[], high: boolean, originVec: V3, spinVec: V3) {
  const bevelSegments = high ? 10 : 6;
  const extruded = new THREE.ExtrudeGeometry(roundedShape(outline, 0.028), {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.072,
    bevelSize: 0.054,
    bevelSegments,
    steps: 3,
    curveSegments: high ? 14 : 8,
  });
  const dense = subdivide(extruded.getAttribute("position").array as Float32Array, high ? 0.12 : 0.18, 5);
  extruded.dispose();

  const raw = new THREE.BufferGeometry();
  raw.setAttribute("position", new THREE.BufferAttribute(dense, 3));
  const welded = mergeVertices(raw, 1e-4);
  raw.dispose();
  welded.computeVertexNormals();

  const flat = welded.toNonIndexed();
  welded.dispose();
  const pos = flat.getAttribute("position").array as Float32Array;
  const norm = flat.getAttribute("normal").array as Float32Array;
  const count = pos.length / 3;
  const part = new Float32Array(count); // 0.0 pure liquid titanium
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

/** Original approved liquid-titanium MK: two watertight beveled extrusions, evenly tessellated and smoothly welded. */
export function buildMonogramGeometry(segments: number): THREE.BufferGeometry {
  const high = segments >= 48;
  const mLetter = buildWatertightLetter(M_OUTLINE, high, [-1.25, 0.34, -0.58], [0.34, -0.82, 0.0]);
  const kLetter = buildWatertightLetter(K_OUTLINE, high, [1.25, -0.28, 0.48], [-0.30, 0.86, 0.08]);

  const parts = [mLetter, kLetter];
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

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < mergedPos.length; i += 3) {
    const x = mergedPos[i], y = mergedPos[i + 1], z = mergedPos[i + 2];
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
