import * as THREE from "three";
import type { Key } from "./board";
import { TOP_Y } from "./config";
import { TAU, clamp, damp, ease, lerp, noise, type Ease, type Tweens } from "./util";

/* The camera: orthographic, seen from an isometric angle. It shows the whole board on the title shot,
   follows Thock while he is played, shakes on impact, and dives into a key when a section opens. */

/** About 30 degrees round and 38 degrees up; and the steeper look into an open key. */
const AZ = 0.52, EL = 0.66;
const DIVE = { h: 3.4, az: AZ - 0.22, el: EL + 0.36 };

type Framing = { x: number; y: number; z: number; h: number; az?: number; el?: number; lift?: number };

export function createCam(tweens: Tweens, calm: boolean) {
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 600);
  const target = new THREE.Vector3(0, 0.6, 0.6);
  /** Height of the picture in world units; direction; and how far the picture is shifted up, as a share of the screen. */
  let h = 24, az = AZ, el = EL, lift = 0;
  let W = 1, H = 1, aspect = 1.6;
  let mode: "title" | "follow" | "held" = "title";
  let trauma = 0, shakeT = 0, hurry = 0;
  /** Set by the interface when the intro is a sheet over the bottom of a phone's screen. */
  let titleLift: number | null = null;
  const back = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), tmp = new THREE.Vector3();

  /** How much of the world a screen shows while playing. Phones get a closer, taller view, and a short
      screen comes closer still, so that Thock stays readable. */
  const playH = () => Math.max(7.5, Math.min(aspect >= 1.15 ? 11.4 : clamp(6.6 / aspect, 11.4, 16), H / 44));
  /** The whole board, if it fits. */
  const titleH = () => Math.min(Math.max(23, 37.5 / aspect), 33);
  const titleShift = () => titleLift ?? (aspect < 0.8 ? 0.21 : 0);

  function apply() {
    const ce = Math.cos(el), se = Math.sin(el);
    back.set(-Math.sin(az) * ce, se, Math.cos(az) * ce);
    camera.position.copy(target).addScaledVector(back, 160);
    camera.lookAt(target);
    camera.updateMatrix();
    right.setFromMatrixColumn(camera.matrix, 0);
    up.setFromMatrixColumn(camera.matrix, 1);
    if (lift) camera.position.addScaledVector(up, -lift * h);
    if (trauma > 0.001) {
      const s = trauma * trauma * (calm ? 0.25 : 1);
      camera.position.addScaledVector(right, (noise(shakeT * 34) - 0.5) * s * 0.9).addScaledVector(up, (noise(shakeT * 39 + 11) - 0.5) * s * 0.9);
      camera.rotation.z += (noise(shakeT * 31 + 5) - 0.5) * s * 0.035;
    }
    camera.top = h / 2; camera.bottom = -h / 2;
    camera.right = (h / 2) * aspect; camera.left = -camera.right;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  function glide(to: Framing, dur: number, how: Ease, done?: () => void) {
    const a = { x: target.x, y: target.y, z: target.z, h, az, el, lift };
    mode = "held";
    tweens.cancel("cam");
    tweens.add({
      dur, ease: how, tag: "cam", done,
      update(e) {
        target.set(lerp(a.x, to.x, e), lerp(a.y, to.y, e), lerp(a.z, to.z, e));
        h = lerp(a.h, to.h, e);
        az = lerp(a.az, to.az ?? AZ, e);
        el = lerp(a.el, to.el ?? EL, e);
        lift = lerp(a.lift, to.lift ?? 0, e);
      },
    });
  }
  function cut(to: Framing) {
    mode = "held";
    tweens.cancel("cam");
    target.set(to.x, to.y, to.z);
    h = to.h; az = to.az ?? AZ; el = to.el ?? EL; lift = 0;
    apply();
  }
  const over = (k: { x: number; z: number }): Framing => ({ x: k.x, y: TOP_Y - 0.25, z: k.z, h: playH() });
  const follow = () => { mode = "follow"; lift = 0; };

  return {
    camera,
    resize(w: number, height: number) { W = w; H = height; aspect = w / height; if (mode === "title") h = titleH(); apply(); },
    /** Once per frame. `who`: where Thock is and how he moves, `ground`: the height of what he stands on. */
    update(dt: number, t: number, who: { pos: THREE.Vector3; vel: THREE.Vector3 }, ground: number) {
      if (mode === "title") {
        h = titleH();
        lift = titleShift();
        // where the whole board doesn't fit, drift across it
        target.set(37.5 / aspect > 33 ? Math.sin(t * 0.14) * 9 : 0, 0.6, 0.6);
      } else if (mode === "follow") {
        const k = 1 - Math.exp(-(hurry > 0 ? 14 : 5.5) * dt);
        hurry -= dt;
        target.x += (who.pos.x + clamp(who.vel.x, -3.5, 3.5) * 0.22 - target.x) * k;
        target.z += (who.pos.z + clamp(who.vel.z, -3.5, 3.5) * 0.22 - target.z) * k;
        target.y += (ground - 0.25 - target.y) * (1 - Math.exp(-4 * dt));
        h = damp(h, playH(), 4, dt);
        az = damp(az, AZ, 5, dt); el = damp(el, EL, 5, dt);
      }
      trauma = Math.max(0, trauma - dt * 1.7);
      shakeT += dt;
      apply();
    },
    follow,
    /** Title shot to gameplay. */
    toPlay: (at: { x: number; z: number }, dur: number) => glide(over(at), dur, ease.inOutCubic, follow),
    /** Push in over a broken key, tilting toward straight down, as if falling in after Thock. */
    dive: (key: Key, dur: number) => glide({ x: key.x, y: 0.3, z: key.z, ...DIVE }, dur, ease.inOutCubic),
    dived: (key: Key) => cut({ x: key.x, y: 0.3, z: key.z, ...DIVE }),
    surface: (key: Key, dur: number) => glide(over(key), dur, ease.inOutCubic, follow),
    /** After something that falls onto a spot: down from the title shot, in as it lands. */
    chase: (at: { x: number; z: number }, dur: number) => glide(over(at), dur, (t) => t * t * (3 - 2 * t)),
    /** Back out to the title shot. */
    toTitle: (dur: number) => glide({ x: 0, y: 0.6, z: 0.6, h: titleH(), lift: titleShift() }, dur, ease.inOutCubic, () => { mode = "title"; }),
    shake(amount: number) { trauma = Math.min(1, Math.max(trauma, amount)); },
    /** Catch up quickly for a moment: Thock has just been put somewhere else. */
    hurry(sec: number) { hurry = sec; },
    setTitleLift(v: number | null) { titleLift = v; },
    get height() { return h; },
    /** Directions on the screen, in the world. */
    get up() { return up; },
    get back() { return back; },

    /** A point in the world, in CSS pixels. */
    project(x: number, y: number, z: number) {
      tmp.set(x, y, z).project(camera);
      return { x: (tmp.x * 0.5 + 0.5) * W, y: (-tmp.y * 0.5 + 0.5) * H };
    },
    yawToCamera: () => Math.atan2(back.x, back.z),
    /** A direction on the screen (x right, y up) as a direction on the board, so that the stick moves Thock
        the way the thumb points. Within 24 degrees of a row or a column it snaps onto that line. */
    stickToWorld(sx: number, sy: number) {
      const se = Math.sin(el), ca = Math.cos(az), sa = Math.sin(az), ang = Math.atan2(sy, sx);
      for (const [x, z] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) {
        const d = Math.abs(ang - Math.atan2((x * sa - z * ca) * se, x * ca + z * sa));
        if (Math.min(d, TAU - d) < 0.42) return { x, z };
      }
      const x = ca * sx + sa * (sy / se), z = sa * sx - ca * (sy / se), m = Math.hypot(x, z) || 1;
      return { x: x / m, z: z / m };
    },
    /** How the board's rows and columns run on the screen (degrees), for the guide lines on the stick. */
    gridAngles() {
      const se = Math.sin(EL), ca = Math.cos(AZ), sa = Math.sin(AZ);
      return [Math.atan2(sa * se, ca), Math.atan2(ca * se, -sa)].map((a) => (a * 180) / Math.PI);
    },
  };
}
export type Cam = ReturnType<typeof createCam>;
