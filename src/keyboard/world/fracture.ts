import * as THREE from "three";
import { sound } from "../sound";
import type { Board, Key } from "./board";
import type { Physics } from "./physics";
import { CAP, PLATE_Y, RIM, TOP_Y } from "./config";
import { TAU, clamp, damp, ease, lerp, rand, type Tweens } from "./util";

/* Breaking a key and putting it together again. A slammed section key cracks along rays from the point
   of impact, the shards fly apart under gravity, and on the way out every shard travels home and the cap
   is whole again. Under each section key is a glowing well: the way in. */

type Point = [x: number, z: number];
type Shard = {
  mesh: THREE.Mesh;
  /** Where it belongs, and its direction from the middle of the key. */
  home: THREE.Vector3; dir: Point;
  /** 0 the middle, 1 around it, 2 the edge. */
  ring: number;
  vel: THREE.Vector3; ang: THREE.Vector3;
  rest: boolean; gone: boolean;
};
type Broken = { shards: Shard[]; flying: boolean; mending: boolean };
/** The glowing space under a key. How strong it is eases to `target`. */
type Well = { group: THREE.Group; shaft: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; power: number; target: number };
type Skin = { top: THREE.Material; side: THREE.Material };

export function createFracture(scene: THREE.Scene, board: Board, physics: Physics, tweens: Tweens) {
  const broken = new Map<Key, Broken>();
  const skins = new Map<Key, Skin>();
  const tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), upright = new THREE.Quaternion();

  /* ------------------------------------------------------------ what is under a key */
  const glowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!, r = g.createRadialGradient(64, 64, 4, 64, 64, 88);
    for (const [at, grey] of [[0, "#ffffff"], [0.35, "#f2f2f2"], [0.75, "#8c8c8c"], [1, "#4a4a4a"]] as const) r.addColorStop(at, grey);
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const wells = new Map<Key, Well>();
  for (const key of board.keys) {
    if (!key.tint) continue;
    const group = new THREE.Group();
    group.position.set(key.x, 0, key.z);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(key.bx * 2, key.bz * 2).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: glowTex, color: key.tint.clone().lerp(new THREE.Color(1, 1, 1), 0.25) }),
    );
    floor.position.y = PLATE_Y + 0.012;
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 0.78, 5.2, 28, 1, true),
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: key.tint }, uPower: { value: 0 } },
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        vertexShader: "varying float vH; void main() { vH = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: "uniform vec3 uColor; uniform float uPower; varying float vH; void main() { gl_FragColor = vec4(uColor * pow(1.0 - vH, 2.2) * uPower, 1.0); }",
      }),
    );
    shaft.position.y = 2.6;
    group.add(floor, shaft);
    group.visible = false;
    scene.add(group);
    wells.set(key, { group, shaft, power: 0, target: 0 });
  }
  // One light for all of them, since only one key is open at a time. It never leaves the scene: a light
  // that came and went would make every material compile again, in the middle of the slam.
  const light = new THREE.PointLight(0xffffff, 0, 13, 0.5);
  scene.add(light);
  function well(key: Key, target: number, power?: number) {
    const w = wells.get(key);
    if (!w) return;
    w.group.visible = target > 0;
    w.target = target;
    if (power !== undefined) w.power = power;
    if (!target || !key.tint) { light.intensity = 0; return; }
    light.position.set(key.x, 1.1, key.z);
    light.color.copy(key.tint);
  }

  /* ------------------------------------------------------------ the pieces */
  /** One piece of the cap: `poly` on its flat top, the same shape wider at the base, closed all round. */
  function shard(key: Key, skin: Skin, poly: Point[], ring: number): Shard {
    let area = 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; area += a[0] * b[1] - b[0] * a[1]; });
    if (area > 0) poly.reverse();
    const n = poly.length, sx = key.bx / key.hx, sz = key.bz / key.hz;
    const top = poly.map(([x, z]) => new THREE.Vector3(x, CAP.h, z));
    const base = poly.map(([x, z]) => new THREE.Vector3(x * sx, 0, z * sz));
    const mid = new THREE.Vector3();
    [...top, ...base].forEach((v) => mid.addScaledVector(v, 1 / (2 * n)));
    const pos: number[] = [], uv: number[] = [];
    const put = (...vs: THREE.Vector3[]) => vs.forEach((v) => {
      pos.push(v.x - mid.x, v.y - mid.y, v.z - mid.z);
      uv.push((v.x + key.hx) / (2 * key.hx), (key.hz - v.z) / (2 * key.hz)); // its own part of the legend
    });
    for (let k = 1; k < n - 1; k++) put(top[0], top[k], top[k + 1]);
    const topCount = pos.length / 3;
    for (let k = 1; k < n - 1; k++) put(base[0], base[k + 1], base[k]);
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; put(top[k], base[k], base[j], top[k], base[j], top[j]); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.addGroup(0, topCount, 0);
    geo.addGroup(topCount, pos.length / 3 - topCount, 1);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, [skin.top, skin.side]);
    mesh.castShadow = mesh.receiveShadow = true;
    const home = new THREE.Vector3(key.x + mid.x, CAP.y0 + mid.y, key.z + mid.z);
    mesh.position.copy(home);
    return { mesh, home, dir: [mid.x, mid.z], ring, vel: new THREE.Vector3(), ang: new THREE.Vector3(), rest: false, gone: false };
  }

  function skinOf(key: Key): Skin {
    const had = skins.get(key);
    if (had) return had;
    const color = key.section?.color ?? "#ffffff";
    const { c, g } = board.legendCanvas(key);
    board.drawLegend(key, g, color);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    const skin = {
      top: new THREE.MeshStandardMaterial({ map, roughness: 0.55 }),
      side: board.glowing(new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.86), roughness: 0.6, flatShading: true })),
    };
    skins.set(key, skin);
    return skin;
  }

  /** Nine rays from the point of impact (relative to the key), each cut twice on its way to the edge. */
  function pieces(key: Key, ix: number, iz: number): Shard[] {
    const { hx, hz } = key, skin = skinOf(key), N = 9;
    const cx = clamp(ix, -hx * 0.55, hx * 0.55), cz = clamp(iz, -hz * 0.55, hz * 0.55);
    const start = rand(0, TAU);
    const rays = Array.from({ length: N }, (_, i) => {
      const a = start + (i + rand(-0.27, 0.27)) * (TAU / N), dx = Math.cos(a), dz = Math.sin(a);
      const edge = (d: number, half: number, c: number) => (Math.abs(d) > 1e-6 ? (Math.sign(d) * half - c) / d : Infinity);
      const t = Math.min(edge(dx, hx, cx), edge(dz, hz, cz));
      const at = (f: number): Point => [cx + dx * t * f, cz + dz * t * f];
      return { a, near: at(rand(0.27, 0.4)), far: at(rand(0.6, 0.76)), edge: at(1) };
    });
    const corners = ([[hx, hz], [-hx, hz], [-hx, -hz], [hx, -hz]] as Point[]).map((p) => ({ p, a: Math.atan2(p[1] - cz, p[0] - cx) }));
    const past = (a: number, from: number) => { while (a < from) a += TAU; return a; };
    return rays.flatMap((A, i) => {
      const B = rays[(i + 1) % N], end = past(B.a, A.a + 1e-9);
      const between = corners.map((c) => ({ p: c.p, a: past(c.a, A.a) })).filter((c) => c.a < end).sort((u, v) => u.a - v.a);
      return [
        shard(key, skin, [[cx, cz], A.near, B.near], 0),
        shard(key, skin, [A.near, A.far, B.far, B.near], 1),
        shard(key, skin, [A.far, A.edge, ...between.map((c) => c.p), B.edge, B.far], 2),
      ];
    });
  }

  /* ------------------------------------------------------------ breaking and mending */
  function clear(key: Key) {
    broken.get(key)?.shards.forEach((s) => { scene.remove(s.mesh); s.mesh.geometry.dispose(); });
    broken.delete(key);
  }
  /** The cap is replaced by its shards, pulled a hair apart so that light leaks through the cracks. */
  function crack(key: Key, ix: number, iz: number) {
    clear(key);
    const shards = pieces(key, ix, iz);
    for (const s of shards) { s.mesh.scale.setScalar(0.94); scene.add(s.mesh); }
    broken.set(key, { shards, flying: false, mending: false });
    key.off = key.vel = key.group.position.y = 0;
    key.load = false; key.broken = true;
    key.cap.visible = key.legend.visible = false;
    well(key, 1.6, 1.2);
    return shards;
  }
  function whole(key: Key) {
    clear(key);
    key.cap.visible = key.legend.visible = true;
    key.broken = false;
    key.off = key.vel = 0;
    well(key, 0, 0);
  }

  return {
    /** One key's pieces, out of sight, so that their materials are ready before the first slam. */
    warm() {
      const skin = skinOf(board.keys.find((k) => k.section)!);
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), [skin.top, skin.side]);
      m.receiveShadow = true;
      m.visible = false;
      scene.add(m);
    },
    crack,
    /** Let go: the middle is punched down the hole, the rest is thrown up and out. */
    shatter(key: Key) {
      const b = broken.get(key);
      if (!b) return;
      b.flying = true;
      for (const s of b.shards) {
        const d = Math.hypot(...s.dir) || 1;
        const [out, up] = s.ring === 0 ? [rand(0.3, 1.2), rand(-7, -4)] : s.ring === 1 ? [rand(1.6, 3.4), rand(2.5, 5.5)] : [rand(2.6, 5.2), rand(4.5, 8.5)];
        s.mesh.scale.setScalar(1);
        s.vel.set((s.dir[0] / d) * out, up, (s.dir[1] / d) * out);
        s.ang.set(rand(-9, 9), rand(-9, 9), rand(-9, 9));
      }
      well(key, 1);
    },
    /** Broken with no show: a section was opened directly. The pieces lie about already. */
    open(key: Key) {
      for (const s of crack(key, 0, 0)) {
        const d = Math.hypot(...s.dir) || 1, r = rand(1.4, 3.2), p = s.mesh.position;
        s.mesh.scale.setScalar(1);
        p.set(key.x + (s.dir[0] / d) * r, TOP_Y + 0.12, key.z + (s.dir[1] / d) * r);
        if (!physics.keyAt(p.x, p.z, 0)) p.y = physics.onRim(p.x, p.z, 0) ? RIM.y + 0.12 : 0.12;
        s.mesh.rotation.set(rand(0, TAU), rand(0, TAU), rand(0, TAU));
        s.rest = true;
      }
      well(key, 1, 1);
    },
    /** Every shard flies home; then the real cap comes back. */
    mend(key: Key, dur: number, done: () => void) {
      const b = broken.get(key);
      if (!b) { whole(key); done(); return; }
      b.mending = true;
      let last = 0;
      for (const { mesh, home, ring } of b.shards) {
        mesh.visible = true;
        if (mesh.position.y < -0.4) mesh.position.set(key.x + rand(-0.3, 0.3), 0.1, key.z + rand(-0.3, 0.3));
        const from = mesh.position.clone(), turn = mesh.quaternion.clone();
        const lift = 0.5 + from.distanceTo(home) * 0.22, delay = (2 - ring) * 0.06 + rand(0, 0.06);
        last = Math.max(last, delay);
        tweens.add({
          delay, dur, ease: ease.inOutCubic, game: true,
          update: (e) => {
            mesh.position.lerpVectors(from, home, e);
            mesh.position.y += Math.sin(Math.PI * e) * lift;
            mesh.quaternion.copy(turn).slerp(upright, e);
            mesh.scale.setScalar(lerp(1, 0.97, e));
          },
        });
      }
      well(key, 0.4);
      tweens.add({ delay: last + dur + 0.02, game: true, done: () => { if (broken.get(key) === b) { whole(key); done(); } } });
    },
    whole,
    /** Safety net: Thock is about to land on it, so it is solid right now. */
    finish(key: Key) {
      if (!key.broken) return;
      whole(key);
      key.vel = 2.2; key.flash = 1;
    },

    update(dt: number) {
      for (const [key, b] of broken) {
        if (!b.flying || b.mending) continue;
        for (const s of b.shards) {
          if (s.rest || s.gone) continue;
          const p = s.mesh.position;
          s.vel.y -= 24 * dt;
          p.addScaledVector(s.vel, dt);
          s.mesh.quaternion.multiply(tmpQ.setFromEuler(tmpE.set(s.ang.x * dt, s.ang.y * dt, s.ang.z * dt)));
          if (Math.abs(p.x - key.x) < key.bx && Math.abs(p.z - key.z) < key.bz) { // over the hole
            if (p.y < -1.2) { s.gone = true; s.mesh.visible = false; } // and through it, into the section below
            continue;
          }
          const k = physics.keyAt(p.x, p.z, 0.05);
          let floor = physics.floorY(p.x, p.z);
          if (k && p.y > TOP_Y - 0.3) floor = TOP_Y + k.off;
          else if (!k && physics.onRim(p.x, p.z, 0) && p.y > RIM.y - 0.3) floor = RIM.y;
          if (p.y >= floor + 0.14) continue;
          p.y = floor + 0.14;
          if (s.vel.y < -1.4) {
            s.vel.set(s.vel.x * 0.6, s.vel.y * -0.34, s.vel.z * 0.6);
            s.ang.multiplyScalar(0.55);
            if (k) k.vel -= 0.5;
            sound.tick();
          } else { s.rest = true; s.vel.set(0, 0, 0); }
        }
      }
      for (const w of wells.values()) {
        if (!w.group.visible) continue;
        w.power = damp(w.power, w.target, 5, dt);
        light.intensity = w.power * 4.7;
        w.shaft.material.uniforms.uPower.value = w.power * 0.5;
      }
    },
  };
}
export type Fracture = ReturnType<typeof createFracture>;
