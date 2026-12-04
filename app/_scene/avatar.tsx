"use client";

/* eslint-disable react-hooks/immutability -- React Three Fiber's frame loop mutates three.js objects,
   shader uniforms and the DOM it keeps in sync once per frame, outside React's render. */

import { useFrame, useLoader } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { Bone, Group, Matrix4, Mesh, MeshStandardMaterial, Object3D, type Material } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { avatar } from "../_lib/scene-config";
import type { Pose } from "./choreography";

/**
 * The avatar, driven by the pose each frame.
 *
 * - Rigged models: the Head/Neck bones turn and ARKit eye morph targets look.
 * - Static meshes (like adrian.glb, one textured mesh with no bones): the
 *   neck is bent in the vertex shader. Vertices above a tilted band turn with
 *   the head about a pivot in the neck; below it they stay with the shoulders.
 */

type NeckUniforms = ReturnType<typeof patchNeck>;

type Rig = {
  kind: "bones" | "neck";
  head?: Bone;
  neck?: Bone;
  morphs: Array<{ mesh: Mesh; index: Record<string, number> }>;
  uniforms: NeckUniforms[];
};

function findBone(root: Object3D, names: readonly string[]): Bone | undefined {
  for (const name of names) {
    const found = root.getObjectByName(name);
    if (found && (found as Bone).isBone) return found as Bone;
  }
  return undefined;
}

function patchNeck(material: Material, meshToModel: Matrix4) {
  const uniforms = {
    uHeadYaw: { value: 0 },
    uHeadPitch: { value: 0 },
    uHeadRoll: { value: 0 },
    uMeshToModel: { value: meshToModel.clone() },
    uModelToMesh: { value: meshToModel.clone().invert() },
  };
  const [px, py, pz] = avatar.neck.pivot;
  const [fx, fy, fz] = avatar.neck.forward;
  const glsl = (n: number) => n.toFixed(5);

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uHeadYaw;
uniform float uHeadPitch;
uniform float uHeadRoll;
uniform mat4 uMeshToModel;
uniform mat4 uModelToMesh;
mat3 neckRotation(vec3 p) {
  float s = p.y + ${glsl(avatar.neck.tilt)} * dot(p, vec3(${glsl(fx)}, ${glsl(fy)}, ${glsl(fz)}));
  float w = smoothstep(${glsl(avatar.neck.blendFrom)}, ${glsl(avatar.neck.blendTo)}, s);
  float y = uHeadYaw * w, x = -uHeadPitch * w, r = uHeadRoll * w;
  mat3 ry = mat3(cos(y), 0.0, -sin(y), 0.0, 1.0, 0.0, sin(y), 0.0, cos(y));
  mat3 rz = mat3(cos(x), sin(x), 0.0, -sin(x), cos(x), 0.0, 0.0, 0.0, 1.0);
  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cos(r), sin(r), 0.0, -sin(r), cos(r));
  return ry * rz * rx;
}`,
      )
      .replace(
        "#include <beginnormal_vertex>",
        `#include <beginnormal_vertex>
vec3 neckP = (uMeshToModel * vec4(position, 1.0)).xyz;
mat3 neckR = neckRotation(neckP);
objectNormal = normalize(mat3(uModelToMesh) * (neckR * (mat3(uMeshToModel) * objectNormal)));`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
vec3 neckPivot = vec3(${glsl(px)}, ${glsl(py)}, ${glsl(pz)});
transformed = (uModelToMesh * vec4(neckR * (neckP - neckPivot) + neckPivot, 1.0)).xyz;`,
      );
  };
  material.customProgramCacheKey = () => "neck-v2";
  material.needsUpdate = true;
  return uniforms;
}

export default function Avatar({ pose, onReady }: { pose: RefObject<Pose | null>; onReady?: () => void }) {
  const gltf = useLoader(GLTFLoader, avatar.url, (loader) => {
    (loader as GLTFLoader).setMeshoptDecoder(MeshoptDecoder);
  });
  const group = useRef<Group>(null);

  const rig = useMemo<Rig>(() => {
    const root = gltf.scene;
    root.updateMatrixWorld(true);
    const head = findBone(root, avatar.bones.head);
    const neck = findBone(root, avatar.bones.neck);
    const morphs: Rig["morphs"] = [];
    const uniforms: Rig["uniforms"] = [];
    root.traverse((obj) => {
      const mesh = obj as Mesh;
      if (!mesh.isMesh) return;
      mesh.frustumCulled = false;
      if (mesh.morphTargetDictionary) morphs.push({ mesh, index: mesh.morphTargetDictionary });
      if (!head) {
        // The neck is defined in the model's own space; this maps the mesh into it.
        const meshToModel = mesh.matrixWorld.clone();
        const own = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((m) => m.clone());
        own.forEach((m) => {
          const std = m as MeshStandardMaterial;
          if (std.isMeshStandardMaterial) {
            // A touch softer than the default, so the face reads as lit, not shiny.
            std.roughness = Math.max(std.roughness, 0.62);
            std.envMapIntensity = 0.6;
          }
          uniforms.push(patchNeck(m, meshToModel));
        });
        mesh.material = Array.isArray(mesh.material) ? own : own[0];
      }
    });
    return { kind: head ? "bones" : "neck", head, neck, morphs, uniforms };
  }, [gltf]);

  const rest = useMemo(
    () => ({ head: rig.head?.quaternion.clone(), neck: rig.neck?.quaternion.clone() }),
    [rig],
  );

  useLayoutEffect(() => {
    onReady?.();
  }, [onReady]);

  useFrame(() => {
    const p = pose.current;
    const g = group.current;
    if (!p || !g) return;
    g.rotation.y = avatar.rotationY + p.shoulderYaw;

    if (rig.kind === "neck") {
      for (const u of rig.uniforms) {
        u.uHeadYaw.value = p.headYaw;
        u.uHeadPitch.value = p.headPitch;
        u.uHeadRoll.value = p.headRoll;
      }
    } else if (rig.head && rest.head) {
      // Share the turn between neck and head bones.
      rig.head.quaternion.copy(rest.head);
      rig.head.rotateY(p.headYaw * 0.6);
      rig.head.rotateX(p.headPitch * 0.6);
      rig.head.rotateZ(p.headRoll);
      if (rig.neck && rest.neck) {
        rig.neck.quaternion.copy(rest.neck);
        rig.neck.rotateY(p.headYaw * 0.4);
        rig.neck.rotateX(p.headPitch * 0.4);
      }
    }

    // Eyes lead, where the model has eye morph targets.
    for (const { mesh, index } of rig.morphs) {
      const inf = mesh.morphTargetInfluences;
      if (!inf) continue;
      const set = (names: readonly string[], v: number) => names.forEach((n) => index[n] !== undefined && (inf[index[n]] = v));
      set(avatar.morphs.lookDown, Math.max(0, p.eyePitch / 0.35));
      set(avatar.morphs.lookRight, Math.max(0, p.eyeYaw / 0.4));
      set(avatar.morphs.lookLeft, Math.max(0, -p.eyeYaw / 0.4));
    }
  });

  return (
    <group ref={group} position={avatar.position as unknown as [number, number, number]} scale={avatar.scale} rotation={[0, avatar.rotationY, 0]}>
      <primitive object={gltf.scene} />
    </group>
  );
}
