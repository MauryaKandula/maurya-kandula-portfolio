import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type V2 = [number, number];
/** Original MK monogram, authored as ten tapered-in-spirit strokes (capsules flattened in Z) in unit-ish space centred on the origin. */
const R = 0.17;
const STROKES: [V2, V2][] = [
  // M
  [[-1.62, -0.88], [-1.62, 0.88]],
  [[-1.62, 0.88], [-0.98, -0.12]],
  [[-0.98, -0.12], [-0.34, 0.88]],
  [[-0.34, 0.88], [-0.34, -0.88]],
  // K
  [[0.36, -0.88], [0.36, 0.88]],
  [[0.36, -0.02], [1.34, 0.88]],
  [[0.62, 0.22], [1.46, -0.88]],
];

export function buildMonogramGeometry(segments: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (const [a, b] of STROKES) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const g = new THREE.CapsuleGeometry(R, len, Math.round(segments / 2), segments, Math.round(segments * 1.2));
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, 0));
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0), q, new THREE.Vector3(1, 1, 0.78),
    );
    g.applyMatrix4(m);
    parts.push(g);
  }
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  merged.center();
  merged.computeBoundingSphere();
  return merged;
}
