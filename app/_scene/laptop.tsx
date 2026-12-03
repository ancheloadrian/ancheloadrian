"use client";

import { useFrame } from "@react-three/fiber";
import { forwardRef, useImperativeHandle, useMemo, useRef, type RefObject } from "react";
import { Color, Group, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { scenePalette } from "../_lib/scene-config";
import { laptopRest, type Pose } from "./choreography";
import { LAPTOP } from "./laptop-dims";

/**
 * A simple, slightly rounded laptop in graphite. Local axes: the hinge runs
 * along X at the origin, the base extends toward +Z (the user), and the lid
 * opens upward so the display faces +Z.
 */
export { LAPTOP };

export type LaptopHandle = {
  /** Display corners in world space: top-left, top-right, bottom-right, bottom-left. */
  corners: () => Vector3[];
  group: Group | null;
};

const Laptop = forwardRef<LaptopHandle, { pose: RefObject<Pose | null> }>(function Laptop({ pose }, ref) {
  const group = useRef<Group>(null);
  const lid = useRef<Group>(null);
  const display = useRef<Mesh>(null);

  const mats = useMemo(
    () => ({
      body: new MeshStandardMaterial({ color: scenePalette.laptopBody, roughness: 0.42, metalness: 0.55 }),
      keys: new MeshStandardMaterial({ color: scenePalette.laptopKeys, roughness: 0.8, metalness: 0.1 }),
      bezel: new MeshStandardMaterial({ color: scenePalette.bezel, roughness: 0.35, metalness: 0.2 }),
      display: new MeshStandardMaterial({ color: "#0b0f16", roughness: 0.25, metalness: 0, emissive: new Color("#05080f"), emissiveIntensity: 1 }),
    }),
    [],
  );

  const geo = useMemo(
    () => ({
      base: new RoundedBoxGeometry(LAPTOP.width, LAPTOP.baseT, LAPTOP.depth, 3, 0.012),
      lid: new RoundedBoxGeometry(LAPTOP.width, LAPTOP.lidH, LAPTOP.lidT, 3, 0.01),
    }),
    [],
  );

  const local = useMemo(() => {
    const y0 = LAPTOP.displayBottom;
    const hw = LAPTOP.displayW / 2;
    const z = LAPTOP.lidT / 2 + 0.0008;
    return [
      new Vector3(-hw, y0 + LAPTOP.displayH, z),
      new Vector3(hw, y0 + LAPTOP.displayH, z),
      new Vector3(hw, y0, z),
      new Vector3(-hw, y0, z),
    ];
  }, []);

  useImperativeHandle(ref, () => ({
    corners: () => {
      const l = lid.current;
      if (!l) return local.map((v) => v.clone());
      l.updateWorldMatrix(true, false);
      return local.map((v) => v.clone().applyMatrix4(l.matrixWorld));
    },
    get group() {
      return group.current;
    },
  }));

  useFrame(() => {
    const p = pose.current;
    const g = group.current;
    if (!p || !g) return;
    const rise = p.laptopRise;
    const [x, y, z] = laptopRest.position;
    // Rises from below the frame, top edge first, tilting back as it settles.
    g.position.set(x + (1 - rise) * 0.08, y - (1 - rise) * laptopRest.drop, z + (1 - rise) * 0.12);
    g.rotation.set(0, laptopRest.yaw + (1 - rise) * 0.25, 0);
    g.visible = rise > 0.001;
    if (lid.current) lid.current.rotation.x = -(laptopRest.lidAngle - Math.PI / 2) - (1 - rise) * 0.35;
    mats.display.emissiveIntensity = 1 + p.screenOn * 2;
  });

  return (
    <group ref={group}>
      {/* Base */}
      <mesh geometry={geo.base} material={mats.body} position={[0, -LAPTOP.baseT / 2, LAPTOP.depth / 2]} />
      <mesh material={mats.keys} position={[0, 0.0005, LAPTOP.depth * 0.36]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[LAPTOP.width * 0.86, LAPTOP.depth * 0.42]} />
      </mesh>
      <mesh material={mats.keys} position={[0, 0.0005, LAPTOP.depth * 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[LAPTOP.width * 0.34, LAPTOP.depth * 0.25]} />
      </mesh>
      {/* Lid, hinged at the back edge of the base */}
      <group ref={lid}>
        <mesh geometry={geo.lid} material={mats.bezel} position={[0, LAPTOP.lidH / 2, 0]} />
        <mesh ref={display} material={mats.display} position={[0, LAPTOP.displayBottom + LAPTOP.displayH / 2, LAPTOP.lidT / 2 + 0.0004]}>
          <planeGeometry args={[LAPTOP.displayW, LAPTOP.displayH]} />
        </mesh>
        <mesh material={mats.body} position={[0, LAPTOP.lidH / 2, -LAPTOP.lidT / 2 - 0.0005]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[LAPTOP.width * 0.98, LAPTOP.lidH * 0.98]} />
        </mesh>
      </group>
    </group>
  );
});

export default Laptop;
