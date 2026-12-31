import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/* Soft studio light shared by the live scene, the preview harness and posters:
   a room environment for the glossy toy look, a warm key, a cool rim. */
export function setupRenderer(renderer: THREE.WebGLRenderer) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);
}

export function addStudio(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  pmrem.dispose();
  scene.environment = env;
  scene.environmentIntensity = 0.82;

  const key = new THREE.DirectionalLight(new THREE.Color("#fff3e6"), 2.1);
  key.position.set(-1.6, 2.2, 2.4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(new THREE.Color("#e9f0ff"), 2.4);
  rim.position.set(2.2, 1.4, -2.0);
  scene.add(rim);
  const under = new THREE.DirectionalLight(new THREE.Color("#ffe9d6"), 0.35);
  under.position.set(0.4, -2.0, 1.2);
  scene.add(under);
  return { env, key, rim, under };
}
