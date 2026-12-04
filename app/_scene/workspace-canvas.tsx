"use client";

/* eslint-disable react-hooks/immutability -- React Three Fiber's frame loop mutates three.js objects,
   shader uniforms and the DOM it keeps in sync once per frame, outside React's render. */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import { NeutralToneMapping, PerspectiveCamera, SRGBColorSpace, Vector3 } from "three";
import { SCREEN_H, SCREEN_W } from "../_screens/tokens";
import { panelPath, poseAt, type Pose } from "./choreography";
import type { LaptopHandle } from "./laptop";
import { applyCamera, quadMatrix, toScreen } from "./projection";
import { SceneLights, SceneModel } from "./scene-contents";
import { getLayout, getTimeline } from "./timeline";

/**
 * The single persistent canvas. Each frame it reads the scroll timeline,
 * eases toward it, poses the avatar, laptop and camera, then updates the two
 * pieces of DOM that must stay locked to the render: the panel outline that
 * clips the scene, and the laptop screen's perspective transform.
 */
export default function WorkspaceCanvas({
  clip,
  screen,
  onReady,
  active,
}: {
  clip: RefObject<HTMLDivElement | null>;
  screen: RefObject<HTMLDivElement | null>;
  onReady: () => void;
  active: boolean;
}) {
  const pose = useRef<Pose | null>(null);
  const laptop = useRef<LaptopHandle | null>(null);

  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={active ? "always" : "never"}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = NeutralToneMapping;
        gl.toneMappingExposure = 1.02;
        gl.outputColorSpace = SRGBColorSpace;
        gl.setClearColor(0x000000, 0);
      }}
      camera={{ fov: 24, near: 0.05, far: 50, position: [0, 0.17, 2.7] }}
      aria-hidden="true"
    >
      <Rig pose={pose} clip={clip} />
      <SceneLights />
      <SceneModel pose={pose} laptop={laptop} onReady={onReady} />
      <ScreenSync laptop={laptop} screen={screen} pose={pose} />
    </Canvas>
  );
}

const smooth = { intro: 0, hold: 0, chapter: 0, init: false };

function Rig({ pose, clip }: { pose: RefObject<Pose | null>; clip: RefObject<HTMLDivElement | null> }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const lastPath = useRef("");

  useFrame((state, delta) => {
    const t = getTimeline();
    const layout = getLayout();
    if (!layout.ready) return;

    // Ease toward the scroll position: quick enough to feel attached,
    // smooth enough to iron out wheel steps. Stopping holds the pose.
    if (!smooth.init) {
      smooth.intro = t.intro;
      smooth.hold = t.hold;
      smooth.chapter = t.chapter;
      smooth.init = true;
    }
    const k = 1 - Math.exp(-Math.min(delta, 0.1) / 0.085);
    for (const key of ["intro", "hold", "chapter"] as const) {
      smooth[key] += (t[key] - smooth[key]) * k;
      if (Math.abs(t[key] - smooth[key]) < 1e-4) smooth[key] = t[key];
    }

    const p = poseAt(smooth.intro, smooth.hold, smooth.chapter, t.screenChapter, t.screenStep, layout, state.clock.elapsedTime);
    pose.current = p;

    applyCamera(camera, p.camera, size.width, size.height, p.panel.h);

    const d = panelPath(p.panel);
    if (d !== lastPath.current && clip.current) {
      clip.current.style.clipPath = `path("${d}")`;
      lastPath.current = d;
    }
  });
  return null;
}

const corners = [
  { x: 0, y: 0, z: 0 },
  { x: 0, y: 0, z: 0 },
  { x: 0, y: 0, z: 0 },
  { x: 0, y: 0, z: 0 },
];
const normal = new Vector3();
const toCam = new Vector3();

function ScreenSync({
  laptop,
  screen,
  pose,
}: {
  laptop: RefObject<LaptopHandle | null>;
  screen: RefObject<HTMLDivElement | null>;
  pose: RefObject<Pose | null>;
}) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const last = useRef("");

  useFrame(() => {
    const el = screen.current;
    const lap = laptop.current;
    const p = pose.current;
    if (!el || !lap || !p) return;
    const w = lap.corners();
    // Hide when the screen is off or turned away from the camera.
    normal.subVectors(w[1], w[0]).cross(new Vector3().subVectors(w[3], w[0])).normalize();
    toCam.subVectors(camera.position, w[0]).normalize();
    const facing = -normal.dot(toCam);
    const opacity = facing > 0.05 ? p.screenOn : 0;
    for (let i = 0; i < 4; i++) toScreen(camera, w[i], size.width, size.height, corners[i]);
    const m = opacity > 0 ? quadMatrix(SCREEN_W, SCREEN_H, corners) : last.current;
    if (m !== last.current) {
      el.style.transform = m;
      last.current = m;
    }
    const o = opacity.toFixed(3);
    if (el.style.opacity !== o) el.style.opacity = o;
  });
  return null;
}
