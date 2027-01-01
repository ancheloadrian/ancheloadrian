import * as THREE from "three";
import type { Physics } from "./physics";
import { RIM, TOP_Y } from "./config";
import { TAU, clamp, ease, lerp, rand } from "./util";

/* Dust, chips, sparks, shock rings and one flash of light. All of it is pooled and instanced, so a slam
   costs three draw calls. */

type Particle = {
  live: boolean; life: number; max: number; size: number;
  x: number; y: number; z: number; vx: number; vy: number; vz: number;
  /** Gravity, air drag, and whether it bounces off the board. */
  g: number; drag: number; bounce: boolean;
  rx: number; ry: number; rz: number; wx: number; wy: number; wz: number;
  /** Its shape: how long it is along each axis. */
  ax: number; ay: number; az: number;
};
const STILL: Particle = { live: false, life: 0, max: 1, size: 0.1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, bounce: false, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, ax: 1, ay: 1, az: 1 };
/** How big a particle is at each age (0…1). */
const SIZE = {
  puff: (age: number) => (0.35 + 0.65 * ease.outCubic(Math.min(1, age * 3))) * (1 - age * age),
  chip: (age: number) => Math.min(1, (1 - age) * 3.5),
  spark: (age: number) => 1 - age,
};
type Pool = { mesh: THREE.InstancedMesh; ps: Particle[]; next: number; size: (age: number) => number };

export const WHITE = new THREE.Color(1, 1, 1);
export const GOLD = new THREE.Color(1, 0.78, 0.2);
const DUST = new THREE.Color(0.86, 0.88, 0.95);

export function createFx(scene: THREE.Scene, physics: Physics) {
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), at = new THREE.Vector3(), sc = new THREE.Vector3();
  const none = new THREE.Matrix4().makeScale(0, 0, 0);

  function pool(geo: THREE.BufferGeometry, mat: THREE.Material, cap: number, kind: keyof typeof SIZE): Pool {
    const mesh = new THREE.InstancedMesh(geo, mat, cap);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = kind === "chip";
    for (let i = 0; i < cap; i++) { mesh.setMatrixAt(i, none); mesh.setColorAt(i, WHITE); }
    scene.add(mesh);
    return { mesh, ps: Array.from({ length: cap }, () => ({ ...STILL })), next: 0, size: SIZE[kind] };
  }
  const puffs = pool(new THREE.IcosahedronGeometry(0.5, 1), new THREE.MeshLambertMaterial(), 110, "puff");
  const chips = pool(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.6, flatShading: true }), 150, "chip");
  const sparks = pool(new THREE.OctahedronGeometry(0.5), new THREE.MeshBasicMaterial(), 150, "spark");

  const ringGeo = new THREE.RingGeometry(0.93, 1, 56).rotateX(-Math.PI / 2);
  const rings = Array.from({ length: 5 }, () => {
    const mesh = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    mesh.visible = false; mesh.renderOrder = 3;
    scene.add(mesh);
    return { mesh, t: 0, dur: 0.4, size: 2 };
  });
  let ringNext = 0;
  const bulb = new THREE.PointLight(0xffffff, 0, 18, 0.5);
  scene.add(bulb);
  const flash = { t: 0, dur: 0.3, power: 0 };

  function spawn(p: Pool, color: THREE.Color, o: Partial<Particle>) {
    const i = p.next;
    p.next = (i + 1) % p.ps.length;
    Object.assign(p.ps[i], STILL, o, { live: true, max: o.life });
    p.mesh.setColorAt(i, color);
    if (p.mesh.instanceColor) p.mesh.instanceColor.needsUpdate = true;
  }
  function move(p: Pool, dt: number) {
    let dirty = false;
    p.ps.forEach((s, i) => {
      if (!s.live) return;
      dirty = true;
      s.life -= dt;
      if (s.life <= 0) { s.live = false; p.mesh.setMatrixAt(i, none); return; }
      s.vy -= s.g * dt;
      if (s.drag) { const d = Math.exp(-s.drag * dt); s.vx *= d; s.vy *= d; s.vz *= d; }
      s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
      if (s.bounce) {
        const k = physics.keyAt(s.x, s.z, 0);
        let floor = physics.floorY(s.x, s.z);
        if (k && s.y > TOP_Y - 0.25) floor = TOP_Y + k.off;
        else if (!k && physics.onRim(s.x, s.z, 0) && s.y > RIM.y - 0.25) floor = RIM.y;
        if (s.y < floor + s.size * 0.5) {
          s.y = floor + s.size * 0.5;
          if (s.vy < 0) s.vy *= -0.36;
          s.vx *= 0.62; s.vz *= 0.62; s.wx *= 0.5; s.wy *= 0.5; s.wz *= 0.5;
        }
      }
      s.rx += s.wx * dt; s.ry += s.wy * dt; s.rz += s.wz * dt;
      const size = s.size * p.size(1 - s.life / s.max);
      m4.compose(at.set(s.x, s.y, s.z), q.setFromEuler(eu.set(s.rx, s.ry, s.rz)), sc.set(size * s.ax, size * s.ay, size * s.az));
      p.mesh.setMatrixAt(i, m4);
    });
    if (dirty) p.mesh.instanceMatrix.needsUpdate = true;
  }

  const fx = {
    dust(x: number, y: number, z: number, n: number, spread: number, up: number, size: number) {
      for (let i = 0; i < n; i++) {
        const a = rand(0, TAU), sp = rand(0.5, 1.6);
        spawn(puffs, DUST, { x: x + Math.cos(a) * spread, y, z: z + Math.sin(a) * spread, vx: Math.cos(a) * sp, vy: rand(0.2, 0.9) * up, vz: Math.sin(a) * sp, drag: 3.2, life: rand(0.32, 0.6), size: size * rand(0.8, 1.5) });
      }
    },
    /** Solid chips of keycap plastic. */
    burst(x: number, y: number, z: number, color: THREE.Color, n: number) {
      for (let i = 0; i < n; i++) {
        const a = rand(0, TAU), sp = rand(1.5, 5.5);
        spawn(chips, Math.random() < 0.75 ? color : WHITE, {
          x: x + Math.cos(a) * 0.3, y: y + rand(0, 0.2), z: z + Math.sin(a) * 0.3, vx: Math.cos(a) * sp, vy: rand(3, 8.5), vz: Math.sin(a) * sp,
          g: 22, life: rand(0.9, 1.7), size: rand(0.06, 0.15), ax: rand(0.6, 1.5), ay: rand(0.4, 1), az: rand(0.6, 1.4),
          rx: rand(0, TAU), ry: rand(0, TAU), wx: rand(-12, 12), wy: rand(-12, 12), wz: rand(-12, 12), bounce: true,
        });
      }
    },
    sparkle(x: number, y: number, z: number, color: THREE.Color, n: number) {
      for (let i = 0; i < n; i++) {
        const a = rand(0, TAU), sp = rand(1.2, 3.6);
        spawn(sparks, color, { x, y, z, vx: Math.cos(a) * sp, vy: rand(0.5, 3.6), vz: Math.sin(a) * sp, g: 6, drag: 2.2, life: rand(0.3, 0.6), size: rand(0.07, 0.14), ry: rand(0, TAU), wy: 9 });
      }
    },
    /** Round the head of someone who has just hit the floor. */
    stars(x: number, y: number, z: number, life = 0.6) {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU;
        spawn(sparks, GOLD, { x: x + Math.cos(a) * 0.25, y, z: z + Math.sin(a) * 0.25, vx: Math.cos(a) * 0.9, vy: 1.3, vz: Math.sin(a) * 0.9, drag: 2.5, life, size: 0.12, wy: 10 });
      }
    },
    /** Speed streaks above a slamming character. */
    trail: (x: number, y: number, z: number) => spawn(sparks, WHITE, { x, y, z, vy: 2, life: 0.2, size: 0.08, ax: 0.35, ay: 6, az: 0.35 }),
    ring(x: number, y: number, z: number, size: number, color: THREE.Color, dur: number) {
      const r = rings[ringNext];
      ringNext = (ringNext + 1) % rings.length;
      Object.assign(r, { t: 0, dur, size });
      r.mesh.position.set(x, y + 0.03, z);
      r.mesh.material.color.copy(color);
      r.mesh.visible = true;
    },
    flash(x: number, y: number, z: number, color: THREE.Color, power: number, dur: number) {
      bulb.position.set(x, y, z);
      bulb.color.copy(color);
      Object.assign(flash, { t: 0, dur, power });
    },
    poof(x: number, y: number, z: number) {
      fx.dust(x, y, z, 9, 0.12, 1.6, 0.17);
      fx.sparkle(x, y, z, GOLD, 6);
      fx.ring(x, y - 0.2, z, 1.2, WHITE, 0.3);
    },
    update(dt: number) {
      move(puffs, dt); move(chips, dt); move(sparks, dt);
      for (const r of rings) {
        if (!r.mesh.visible) continue;
        r.t += dt;
        const k = r.t / r.dur;
        if (k >= 1) { r.mesh.visible = false; continue; }
        r.mesh.scale.setScalar(lerp(0.25, r.size, ease.outCubic(k)));
        r.mesh.material.opacity = (1 - k) * 0.7;
      }
      if (flash.power <= 0) return;
      flash.t += dt;
      const k = clamp(flash.t / flash.dur, 0, 1);
      bulb.intensity = flash.power * (1 - k) * (1 - k);
      if (k >= 1) flash.power = 0;
    },
  };
  return fx;
}
export type Fx = ReturnType<typeof createFx>;
