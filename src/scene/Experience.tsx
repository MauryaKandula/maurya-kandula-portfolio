"use client";
import { Canvas } from "@react-three/fiber";
import Scene from "./Scene";

export default function Experience({ onFail }: { onFail: (why: string) => void }) {
  return (
    <Canvas
      className="mz-canvas"
      frameloop="never"
      dpr={1}
      flat
      gl={{ antialias: false, alpha: false, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 34, near: 0.1, far: 60, position: [0, 0, 7.5] }}
      aria-hidden="true"
      onCreated={({ gl }) => gl.setClearColor(0x020617, 1)}
    >
      <Scene onFail={onFail} />
    </Canvas>
  );
}
