"use client";

import { Suspense, useRef, type RefObject } from "react";
import type { Pose } from "./choreography";
import Avatar from "./avatar";
import Laptop, { type LaptopHandle } from "./laptop";

/**
 * Lights, avatar and laptop. Shared by the live canvas and the poster
 * renderer, so the static portrait is lit exactly like the live scene.
 */
export function SceneLights() {
  return (
    <>
      <hemisphereLight args={["#ffffff", "#cfd0cb", 1.75]} />
      {/* Key: broad and soft, from front left and above. */}
      <directionalLight position={[-1.8, 2.0, 2.8]} intensity={1.05} color="#fff8ef" />
      {/* Fill from the right, cooler and weaker. */}
      <directionalLight position={[2.6, 0.6, 2.0]} intensity={0.55} color="#eef2f7" />
      {/* Rim from behind, to lift the hair and shoulders off the pale panel. */}
      <directionalLight position={[0.8, 2.4, -2.6]} intensity={1.25} color="#ffffff" />
    </>
  );
}

export function SceneModel({
  pose,
  laptop,
  onReady,
  withLaptop = true,
}: {
  pose: RefObject<Pose | null>;
  laptop?: RefObject<LaptopHandle | null>;
  onReady?: () => void;
  withLaptop?: boolean;
}) {
  const fallbackRef = useRef<LaptopHandle>(null);
  return (
    <>
      <Suspense fallback={null}>
        <Avatar pose={pose} onReady={onReady} />
      </Suspense>
      {withLaptop && <Laptop ref={laptop ?? fallbackRef} pose={pose} />}
    </>
  );
}
