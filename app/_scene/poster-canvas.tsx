"use client";

/* eslint-disable react-hooks/immutability -- React Three Fiber's frame loop mutates three.js objects,
   shader uniforms and the DOM it keeps in sync once per frame, outside React's render. */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import { NeutralToneMapping, PerspectiveCamera, SRGBColorSpace } from "three";
import { poseAt, type Pose } from "./choreography";
import { applyCamera } from "./projection";
import { SceneLights, SceneModel } from "./scene-contents";
import type { Layout } from "./timeline";

/**
 * Renders the portrait exactly as the live scene's first frame, with the
 * panel filling the canvas, for scripts/render-posters.mjs to capture.
 */
export default function PosterCanvas() {
  const pose = useRef<Pose | null>(null);
  return (
    <Canvas
      style={{ position: "fixed", inset: 0 }}
      dpr={1}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = NeutralToneMapping;
        gl.toneMappingExposure = 1.02;
        gl.outputColorSpace = SRGBColorSpace;
        gl.setClearColor(0x000000, 0);
      }}
      camera={{ fov: 24, near: 0.05, far: 50 }}
    >
      <PosterRig pose={pose} />
      <SceneLights />
      <SceneModel
        pose={pose}
        withLaptop={false}
        onReady={() => {
          setTimeout(() => document.documentElement.setAttribute("data-poster-ready", ""), 400);
        }}
      />
    </Canvas>
  );
}

function PosterRig({ pose }: { pose: React.RefObject<Pose | null> }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  useFrame(() => {
    const layout: Layout = {
      vw: size.width,
      vh: size.height,
      compact: false,
      heroH: 1,
      segments: {},
      heroPanel: {
        box: { x: 0, y: 0, w: size.width, h: size.height },
        notchW: 0,
        notchH: 0,
        radius: 0,
        stepRadius: 0,
        fillet: 0,
      },
      copyRight: 0,
      ready: true,
    };
    const p = poseAt(0, 0, 0, -1, 0, layout, 0, false);
    pose.current = p;
    applyCamera(camera, p.camera, size.width, size.height, p.panel.h);
  });
  return null;
}
