import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type V2 = [number, number];

/** Uniform-thickness (0.27) architectural outlines, counter-clockwise, centred on the origin after build. */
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

/** Liquid-titanium MK: two watertight beveled extrusions, evenly tessellated and smoothly welded. */
export function buildMonogramGeometry(segments: number): THREE.BufferGeometry {
  const high = segments >= 48;
  const bevelSegments = high ? 10 : 6;
  const extruded = new THREE.ExtrudeGeometry([roundedShape(M_OUTLINE), roundedShape(K_OUTLINE)], {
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
  const merged = mergeVertices(raw, 1e-4);
  raw.dispose();
  merged.center();
  merged.computeVertexNormals();
  merged.computeBoundingSphere();
  return merged;
}
