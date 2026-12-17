import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type V2 = [number, number];

/** Cyber-architectural chamfered outlines with aerodynamic 45-degree terminals and deeper milled bevels. */
const M_OUTLINE: V2[] = [
  [-1.72, -0.94], [-1.39, -0.94], [-1.39, 0.38], [-1.03, -0.34], [-0.81, -0.34], [-0.45, 0.38],
  [-0.45, -0.94], [-0.14, -0.94], [-0.14, 0.94], [-0.48, 0.94], [-0.92, 0.06], [-1.36, 0.94], [-1.72, 0.80],
];
const K_OUTLINE: V2[] = [
  [0.20, -0.94], [0.49, -0.94], [0.49, -0.07], [1.18, -0.94], [1.56, -0.94], [0.76, 0.04],
  [1.48, 0.94], [1.12, 0.94], [0.49, 0.14], [0.49, 0.94], [0.20, 0.82],
];

/** Bioluminescent core veins inlaid into the M apex and K diagonal energy spine. */
const M_VEIN: V2[] = [
  [-1.24, 0.56], [-1.14, 0.62], [-0.92, 0.18], [-0.70, 0.62], [-0.60, 0.56], [-0.85, 0.04], [-0.99, 0.04],
];
const K_VEIN: V2[] = [
  [0.64, 0.04], [1.22, 0.78], [1.31, 0.74], [0.74, 0.04], [1.34, -0.74], [1.24, -0.78],
];

/** Closed polygon with every corner rounded by a small quadratic fillet (smooth bevel sweep, no miter spikes). */
function roundedShape(pts: V2[], r = 0.026): THREE.Shape {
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

function buildWeldedPart(geo: THREE.BufferGeometry, partId: number, offsetZ = 0) {
  const welded = mergeVertices(geo, 1e-4);
  geo.dispose();
  if (offsetZ !== 0) welded.translate(0, 0, offsetZ);
  welded.computeVertexNormals();
  const flat = welded.toNonIndexed();
  welded.dispose();
  const pos = flat.getAttribute("position").array as Float32Array;
  const norm = flat.getAttribute("normal").array as Float32Array;
  const count = pos.length / 3;
  const part = new Float32Array(count).fill(partId);
  flat.dispose();
  return { pos, norm, part };
}

function buildOrbitalKeel(sign: 1 | -1, high: boolean) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(sign * -1.55, sign * -1.16, sign * 0.30),
    new THREE.Vector3(sign * -0.45, sign * -1.34, sign * 0.36),
    new THREE.Vector3(sign * 0.85, sign * -1.22, sign * 0.28),
    new THREE.Vector3(sign * 1.88, sign * -0.64, sign * 0.08),
  ]);
  const tube = new THREE.TubeGeometry(curve, high ? 40 : 24, 0.032, high ? 10 : 6, false);
  // Subtle taper toward ends in Z/Y
  const p = tube.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const tip = Math.min(1, Math.max(0.25, 1.0 - Math.abs(x * 0.35)));
    p.setZ(i, p.getZ(i) * (0.85 + 0.15 * tip));
  }
  return buildWeldedPart(tube, 2.0, 0);
}

/** Multi-part sculpted liquid-titanium MK: chamfered body (0), cyan core veins (1), and twin orbital keel arcs (2). */
export function buildMonogramGeometry(segments: number): THREE.BufferGeometry {
  const high = segments >= 48;
  const bevelSegments = high ? 10 : 6;

  // Part 0: Sculpted titanium MK main body
  const extruded = new THREE.ExtrudeGeometry([roundedShape(M_OUTLINE), roundedShape(K_OUTLINE)], {
    depth: 0.30,
    bevelEnabled: true,
    bevelThickness: 0.082,
    bevelSize: 0.058,
    bevelSegments,
    steps: 3,
    curveSegments: high ? 14 : 8,
  });
  const denseBody = subdivide(extruded.getAttribute("position").array as Float32Array, high ? 0.12 : 0.18, 5);
  extruded.dispose();
  const bodyRaw = new THREE.BufferGeometry();
  bodyRaw.setAttribute("position", new THREE.BufferAttribute(denseBody, 3));
  const body = buildWeldedPart(bodyRaw, 0.0, 0);

  // Part 1: Embedded bioluminescent core veins
  const veinExtrude = new THREE.ExtrudeGeometry([roundedShape(M_VEIN, 0.012), roundedShape(K_VEIN, 0.012)], {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.016,
    bevelSegments: high ? 4 : 2,
    steps: 1,
    curveSegments: high ? 8 : 4,
  });
  const vein = buildWeldedPart(veinExtrude, 1.0, -0.02);

  // Part 2: Twin orbital titanium keel arcs
  const keelA = buildOrbitalKeel(1, high);
  const keelB = buildOrbitalKeel(-1, high);

  // Center around the main body bounds so MK stays optically balanced
  const parts = [body, vein, keelA, keelB];
  const totalFloats = parts.reduce((acc, pt) => acc + pt.pos.length, 0);
  const totalVerts = totalFloats / 3;
  const mergedPos = new Float32Array(totalFloats);
  const mergedNorm = new Float32Array(totalFloats);
  const mergedPart = new Float32Array(totalVerts);

  let vOff = 0;
  for (const pt of parts) {
    mergedPos.set(pt.pos, vOff * 3);
    mergedNorm.set(pt.norm, vOff * 3);
    mergedPart.set(pt.part, vOff);
    vOff += pt.part.length;
  }

  // Center using main body bounding box
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < body.pos.length; i += 3) {
    minX = Math.min(minX, body.pos[i]); maxX = Math.max(maxX, body.pos[i]);
    minY = Math.min(minY, body.pos[i + 1]); maxY = Math.max(maxY, body.pos[i + 1]);
    minZ = Math.min(minZ, body.pos[i + 2]); maxZ = Math.max(maxZ, body.pos[i + 2]);
  }
  const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5, cz = (minZ + maxZ) * 0.5;
  for (let i = 0; i < mergedPos.length; i += 3) {
    mergedPos[i] -= cx;
    mergedPos[i + 1] -= cy;
    mergedPos[i + 2] -= cz;
  }

  const finalGeo = new THREE.BufferGeometry();
  finalGeo.setAttribute("position", new THREE.BufferAttribute(mergedPos, 3));
  finalGeo.setAttribute("normal", new THREE.BufferAttribute(mergedNorm, 3));
  finalGeo.setAttribute("aPart", new THREE.BufferAttribute(mergedPart, 1));
  finalGeo.computeBoundingBox();
  finalGeo.computeBoundingSphere();
  return finalGeo;
}
