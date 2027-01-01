import * as THREE from "three";
import { Thock, THOCK_PAL, smileTexture, type ThockMaterials } from "../../scene/thock";
import { sound } from "../sound";
import type { Cam } from "./cam";
import type { Char } from "./char";
import { MAX_SPEED } from "./char";
import type { Fx } from "./fx";
import type { Physics } from "./physics";
import { TAU, angLerp, clamp, damp, ease, rand } from "./util";

/* How Thock looks while he is played. The model is the main page's (scene/thock.ts); here his pose is
   worked out every frame from what the character does: idle, walk, run, jump, fall, slam, land, teeter,
   plunge, come back. */

/** His finishes, plainer than on the main page: he is small here, lit by the board's two lights. */
function finishes(): ThockMaterials {
  const plain = (color: THREE.ColorRepresentation, roughness: number, more?: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ color, roughness, ...more });
  const map = smileTexture();
  return {
    body: plain(THOCK_PAL.body, 0.5),
    red: plain(THOCK_PAL.signal, 0.48, { emissive: THOCK_PAL.signal, emissiveIntensity: 0, side: THREE.DoubleSide }),
    eye: plain(0xffffff, 0.3, { emissive: 0xffffff, emissiveIntensity: 0.22 }),
    pupil: plain(THOCK_PAL.pupil, 0.3),
    glint: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    mouth: plain(THOCK_PAL.mouth, 0.5, { emissive: THOCK_PAL.mouth, emissiveIntensity: 0.35 }),
    smile: plain(0xffffff, 0.5, { map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.4, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  };
}

type Fidget = "wave" | "peek" | "cheer" | null;

export function createAnim(scene: THREE.Scene, physics: Physics, fx: Fx, cam: Cam) {
  const thock = new Thock(null, finishes());
  const { root } = thock;
  thock.spinAxis.set(-1, 0, 0); // he flips head over heels here
  root.traverse((o) => { if (o instanceof THREE.Mesh && !(o.material as THREE.Material).transparent) o.castShadow = true; });
  scene.add(root);

  // a soft spot right under him: the landing guide every platformer needs
  const spot = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.26, depthWrite: false }));
  spot.renderOrder = 2;
  scene.add(spot);

  let yaw = 0, yawTo = 0, scale = 1, turned = 0;
  let stride = 0, side = 1, idle = 0, trail = 0;
  let fidget: Fidget = null, fidgetAge = 0, fidgetIn = 5;
  const busy = () => { idle = 0; fidget = null; fidgetIn = rand(4, 7); };

  return {
    thock,
    kick: (v: number) => thock.kick(v),
    flatten: () => thock.squeeze(-0.5),
    stretch: (v: number) => thock.squeeze(v),
    /** His size right now; it eases back to 1 (less while he falls out of sight). */
    size(v: number) { scale = v; },
    get scale() { return scale; },
    face(to: number) { yaw = yawTo = to; },
    /** How far he has turned over on his way down from the main page (rad). */
    tumble(a: number) { turned = a; },
    /** After dark his reds shine a little, so that he stays easy to find. */
    setNight(v: number) { thock.materials.red.emissiveIntensity = v * 1.15; },
    cheer() { fidget = "cheer"; fidgetAge = 0; },
    wave() { fidget = "wave"; fidgetAge = 0; },

    update(dt: number, t: number, char: Char) {
      const { state, stateT, grounded, pos, vel } = char;
      const speed = Math.hypot(vel.x, vel.z);
      const p = thock.rest();
      let spin = 0, sizeTo = 1;

      switch (state) {
        case "play":
          if (grounded && char.teetering && speed < 1.3) {
            // caught at the edge of a key: arms windmill and he rocks until the player backs off or commits
            const w = t * 17, rock = Math.sin(t * 12.5);
            p.lean = 0.2 + rock * 0.13; p.bob = Math.abs(rock) * 0.012;
            p.hlx = -0.3; p.hrx = 0.3;
            p.hly = 0.31 + Math.sin(w) * 0.13; p.hlz = 0.02 + Math.cos(w) * 0.14;
            p.hry = 0.31 - Math.sin(w) * 0.13; p.hrz = 0.02 - Math.cos(w) * 0.14;
            p.footL = p.footR = 0.035; p.open = 1.3; p.pupil = 0.8; p.mouth = 0.55; p.smile = 0; p.lookY = -0.55;
            yawTo = Math.atan2(char.edge.x, char.edge.z);
            busy();
          } else if (grounded && speed > 0.25) {
            // a walk blends into a run as he speeds up: longer strides, more lean, dust at each footfall
            const run = clamp((speed - 1.6) / (MAX_SPEED - 1.6), 0, 1);
            stride += speed * dt * (9.6 - run * 1.6);
            const s = Math.sin(stride), c = Math.cos(stride);
            p.footL = s * (0.07 + run * 0.035); p.footR = -p.footL;
            p.footLY = Math.max(0, c) * (0.04 + run * 0.03); p.footRY = Math.max(0, -c) * (0.04 + run * 0.03);
            p.bob = Math.abs(s) * (0.014 + run * 0.02); p.lean = 0.1 + run * 0.2;
            p.hlz = 0.02 - s * (0.07 + run * 0.06); p.hrz = 0.02 + s * (0.07 + run * 0.06);
            const now = s >= 0 ? 1 : -1;
            if (now !== side) {
              side = now; sound.step();
              if (run > 0.6) fx.dust(pos.x - Math.sin(yaw) * 0.14, pos.y + 0.03, pos.z - Math.cos(yaw) * 0.14, 1, 0.04, 0.45, 0.085);
            }
            busy();
          } else if (grounded) {
            // idle: breathe, glance about, and now and then wave at the player or look up
            idle += dt;
            p.squash = Math.sin(t * 2.6) * 0.022;
            p.lookX = Math.sin(t * 0.8) * 0.55;
            if (fidget) {
              fidgetAge += dt;
              if (fidget === "wave") { p.hrx = 0.3; p.hry = 0.43 + Math.sin(t * 15) * 0.035; p.smile = 1.35; p.open = 0.9; if (fidgetAge > 1.3) fidget = null; }
              else if (fidget === "cheer") { p.hly = p.hry = 0.44 + Math.sin(t * 18) * 0.03; p.open = 0.38; p.smile = 1.5; p.squash = Math.sin(t * 18) * 0.06; if (fidgetAge > 0.9) fidget = null; }
              else { p.lookY = 0.7; p.lookX = 0; if (fidgetAge > 1.1) fidget = null; }
            } else if ((fidgetIn -= dt) <= 0) { fidget = Math.random() < 0.6 ? "wave" : "peek"; fidgetAge = 0; fidgetIn = rand(5, 9); }
          } else if (vel.y > 0) {
            p.squash = 0.15; p.hly = p.hry = 0.31; p.open = 1.15; p.mouth = 0.25; p.smile = 0; p.footL = p.footR = -0.03; p.footLY = p.footRY = 0.025;
          } else {
            const f = Math.sin(t * 22) * 0.04;
            p.squash = 0.07; p.hly = 0.35 + f; p.hry = 0.35 - f; p.open = 1.2; p.lookY = -0.7; p.mouth = 0.4; p.smile = 0; p.footLY = p.footRY = 0.03;
          }
          if (grounded && char.stun > 0) { p.open = 0.22; p.squash = -0.12; p.mouth = 0.2; p.smile = 0; } // shaking off a heavy landing
          break;
        case "slamWind":
          p.flip = ease.inOutQuad(clamp(stateT / 0.15, 0, 1)) * TAU; p.squash = -0.16; p.slant = 0.5; p.open = 0.8; p.hly = p.hry = 0.27; p.smile = 0.5;
          break;
        case "slam":
          p.squash = 0.3; p.slant = 0.62; p.open = 0.72; p.mouth = 0.25; p.smile = 0; p.hlx = -0.17; p.hrx = 0.17; p.hly = p.hry = 0.4; p.footLY = p.footRY = 0.05;
          trail += dt;
          if (trail > 0.012) { trail = 0; fx.trail(pos.x + rand(-0.14, 0.14), pos.y + 0.55, pos.z + rand(-0.14, 0.14)); }
          break;
        case "plunge": {
          const f = Math.sin(t * 30) * 0.09;
          p.roll = Math.sin(t * 17) * 0.45; p.hly = 0.37 + f; p.hry = 0.37 - f; p.open = 1.42; p.pupil = 0.55; p.mouth = 1; p.smile = 0;
          p.footL = Math.sin(t * 26) * 0.07; p.footR = -p.footL; p.footLY = p.footRY = 0.03; sizeTo = 0.74;
          break;
        }
        case "splat":
          p.squash = -0.56; p.open = 0.1; p.mouth = 0.12; p.smile = 0; p.hlx = -0.34; p.hrx = 0.34; p.hly = p.hry = 0.07;
          break;
        case "enter":
          spin = stateT * 17; p.squash = 0.22; p.open = 1.32; p.mouth = 0.5; p.smile = 0; p.hly = p.hry = 0.42; sizeTo = 0.6;
          break;
        case "exit":
          spin = stateT * 10; p.squash = vel.y > 0 ? 0.24 : 0.06; p.hly = p.hry = 0.44; p.open = 0.4; p.smile = 1.5;
          break;
        case "respawn":
          p.open = 1.25; p.hly = p.hry = 0.34; p.smile = 0.4;
          break;
        case "arrive": {
          const f = Math.sin(t * 30) * 0.09;
          p.roll = Math.sin(t * 9) * 0.2; p.hly = 0.37 + f; p.hry = 0.37 - f; p.open = 1.42; p.pupil = 0.6; p.mouth = 1; p.smile = 0;
          p.footL = Math.sin(t * 26) * 0.07; p.footR = -p.footL; p.footLY = p.footRY = 0.03;
          break;
        }
        default: break;
      }

      // facing: the way he runs; after a pause he turns to look at the player
      if (state === "play") {
        if (speed > 0.3) yawTo = Math.atan2(vel.x, vel.z);
        else if (grounded && idle > 2.2) yawTo = cam.yawToCamera();
      }
      yaw = angLerp(yaw, yawTo, 1 - Math.exp(-13 * dt));
      if (state !== "arrive") scale = damp(scale, sizeTo, 13, dt); // falling in, something else says how big he is
      root.visible = char.visible;
      root.rotation.set(0, yaw + spin, 0);
      root.scale.setScalar(Math.max(0.001, scale));
      root.position.copy(pos);
      thock.tumble = state === "arrive" ? turned : 0;
      thock.apply(dt);
      thock.fadeLegends(cam.camera.position);

      const g = physics.groundAt(pos.x, pos.z, 0.02);
      spot.visible = char.visible && !!g && g.y <= pos.y + 0.06 && state !== "plunge" && state !== "enter" && state !== "splat";
      if (g && spot.visible) {
        const k = clamp(1 - (pos.y - g.y) / 3.4, 0.25, 1);
        spot.position.set(pos.x, g.y + 0.016, pos.z);
        spot.scale.setScalar(k * Math.min(1, scale + 0.2));
        spot.material.opacity = 0.27 * k;
      }
    },
  };
}
export type Anim = ReturnType<typeof createAnim>;
