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


/** Unwrap each closed extrusion onto a cylinder. Side quads follow contour
 * order (a,b,d / b,c,d). Caps reuse those exact rim coordinates. */
function pairSurface(mesh: THREE.ExtrudeGeometry, layers: number) {
  const pos = mesh.getAttribute("position");
  const pairs = new Float32Array(pos.count * 6);
  const key = (i: number) => pos.getX(i) + "," + pos.getY(i) + "," + pos.getZ(i);
  const stride = layers * 6;
  for (let g = 1; g < mesh.groups.length; g += 2) {
    const wall = mesh.groups[g], cap = mesh.groups[g - 1];
    const rim = new Map<string, number>();
    const lengths = [0];
    const center = g === 1 ? -1 : 1;
    for (let i = wall.start; i < wall.start + wall.count; i += stride) {
      lengths.push(lengths.at(-1)! + Math.hypot(pos.getX(i+1)-pos.getX(i), pos.getY(i+1)-pos.getY(i)));
    }
    const write = (i: number, a: number) => {
      pairs.set([pos.getX(i), pos.getY(i), pos.getZ(i), center * 2 + Math.cos(a), Math.sin(a), (pos.getZ(i)-0.12)/0.192], i * 6);
    };
    for (let j = 0; j < lengths.length - 1; j++) {
      const angle = (k: number) => Math.PI * (1.24 + 2 * lengths[k] / lengths.at(-1)!);
      const a = angle(j), b = angle(j + 1);
      const start = wall.start + j * stride;
      rim.set(key(start), a);
      rim.set(key(start + stride - 1), a);
      for (let k = 0; k < stride; k++) write(start + k, [1,3,4].includes(k % 6) ? b : a);
    }
    for (let i = cap.start; i < cap.start + cap.count; i++) write(i, rim.get(key(i))!);
  }
  return pairs;
}

/** Split both surfaces along the same edges, including long target chords. */
function subdivide(pos: Float32Array, maxEdge: number, maxPasses: number): Float32Array {
  let tris = Array.from(pos);
  for (let pass = 0; pass < maxPasses; pass++) {
    const out: number[] = [];
    let split = false;
    for (let i = 0; i < tris.length; i += 18) {
      const v = [0, 6, 12].map(o => tris.slice(i + o, i + o + 6));
      const d = [0, 1, 2].map((k) => Math.max(Math.abs(v[k][3] - v[(k + 1) % 3][3]), Math.hypot(v[k][0] - v[(k + 1) % 3][0], v[k][1] - v[(k + 1) % 3][1], v[k][2] - v[(k + 1) % 3][2])));
      const k = d.indexOf(Math.max(...d));
      if (d[k] <= maxEdge) { out.push(...v[0], ...v[1], ...v[2]); continue; }
      split = true;
      const a = v[k], b = v[(k + 1) % 3], c = v[(k + 2) % 3];
      const m = a.map((value, j) => (value + b[j]) / 2);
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
  const bevelSegments = high ? 10 : 6, steps = 3;
  const extruded = new THREE.ExtrudeGeometry([roundedShape(M_OUTLINE), roundedShape(K_OUTLINE)], {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.072,
    bevelSize: 0.054,
    bevelSegments, steps,
    curveSegments: high ? 14 : 8,
  });
  const dense = subdivide(pairSurface(extruded, steps + 2 * bevelSegments), high ? 0.13 : 0.19, 5);
  extruded.dispose();
  const raw = new THREE.BufferGeometry();
  const solid = new Float32Array(dense.length / 2), flow = new Float32Array(solid.length);
  for (let i = 0; i < dense.length; i += 6) {
    const j = i / 2;
    solid[j] = dense[i]; solid[j+1] = dense[i+1]; solid[j+2] = dense[i+2];
    // Project the capped cylinder onto two overlapping, tapered stream lobes.
    const side = Math.sign(dense[i+3]);
    const x = dense[i+3] - 2 * side, y = dense[i+4], z = dense[i+5];
    const len = Math.hypot(x,y,z);
    flow[j] = side * 0.82 + x / len * 1.13;
    flow[j+1] = y / len * 0.30;
    flow[j+2] = z / len * 0.34;
  }
  raw.setAttribute("position", new THREE.BufferAttribute(solid, 3));
  raw.setAttribute("currentPos", new THREE.BufferAttribute(flow, 3));
  const merged = mergeVertices(raw, 1e-4);
  raw.dispose();
  merged.center();
  merged.computeVertexNormals();
  merged.computeBoundingSphere();
  return merged;
}
