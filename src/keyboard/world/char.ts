import * as THREE from "three";
import { sound } from "../sound";
import type { Anim } from "./anim";
import type { Key } from "./board";
import type { Cam } from "./cam";
import type { Fracture } from "./fracture";
import { GOLD, type Fx } from "./fx";
import type { Ground, Physics } from "./physics";
import type { Controls } from "./input";
import { PLATE_Y, RIM, TOP_Y } from "./config";
import { clamp } from "./util";

/* Thock's rules: walking, jumping, the ground slam, falling into gaps and coming back, and the scripted
   drops into and out of a section. It knows nothing about how he looks; anim.ts reads its state. */

/** His size (radius, height) and how he moves: top speed, pull and grip, gravity, the jump and where it is
    cut short, the slam; how long after an edge a jump still counts and how early one may be pressed; how
    long he holds at an edge. */
const R = 0.2, H = 0.5;
export const MAX_SPEED = 3.5;
const ACC = 30, GRIP = 38, AIR = 21, GRAVITY = 25, JUMP = 7.1, CUT = 5, SLAM = 27, COYOTE = 0.1, BUFFER = 0.13, EDGE = 0.38;

export type CharState = "play" | "slamWind" | "slam" | "plunge" | "splat" | "respawn" | "enter" | "inside" | "exit" | "arrive";

/** What the rest of the game wants to hear about. */
export type CharEvents = {
  landed(key: Key | null): void;
  fell(): void;
  /** Held at the edge of a key. */
  teetered(): void;
  /** Shift pressed with both feet on the ground. */
  slammedOnGround(): void;
  /** A slam reached a section key, at (x, z) from its middle. */
  broke(key: Key, x: number, z: number): void;
  /** A slam on anything else. */
  hit(x: number, y: number, z: number, key: Key | null): void;
  /** Back on the board after a section. */
  surfaced(): void;
};

type Gear = { physics: Physics; anim: Anim; fx: Fx; cam: Cam; fracture: Fracture; on: CharEvents };

export function createChar({ physics, anim, fx, cam, fracture, on }: Gear) {
  const pos = new THREE.Vector3(), vel = new THREE.Vector3(); // pos: his soles
  const safe = { x: 0, y: TOP_Y, z: 0 }; // the last place he stood securely
  const stats = { walked: 0, jumps: 0 };
  /** Which way the edge he is held at faces. */
  const edge = { x: 0, z: 0 };
  let state: CharState = "play", stateT = 0;
  let grounded = false, platform: Ground | null = null, visible = true;
  let coyote = 0, buffer = 0, stun = 0, locked = false, jumped = false, groundT = 0, lastGroundY = TOP_Y;
  let placed = false, yelped = false, exitKey: Key | null = null;
  let edgeT = 0, teeter = 0; // how long he has been pushed against an edge, and how long he still wobbles there
  let combo = false; // touch: one press of Slam does the hop and, at the top of it, the slam

  const go = (s: CharState) => { state = s; stateT = 0; };
  function leave() {
    if (platform?.key) platform.key.load = false;
    platform = null; grounded = false; groundT = 0; edgeT = 0; teeter = 0;
  }
  /** Standing on a key, right now. */
  function placeOn(key: Key) {
    leave();
    pos.set(key.x, TOP_Y + key.off, key.z); vel.set(0, 0, 0);
    platform = { key, y: pos.y }; key.load = true; grounded = true;
    lastGroundY = pos.y; Object.assign(safe, { x: pos.x, y: TOP_Y, z: pos.z });
    visible = true; locked = jumped = combo = false; stun = 0;
    anim.size(1); go("play");
  }
  function land(g: Ground) {
    const impact = Math.max(0, -vel.y);
    if (platform?.key && platform.key !== g.key) platform.key.load = false;
    platform = g; grounded = true; locked = jumped = combo = false; groundT = 0;
    pos.y = lastGroundY = g.y; vel.y = 0;
    vel.x *= 0.45; vel.z *= 0.45; // landings grip, so a hop to the far edge of a key doesn't slide off it
    if (g.key) { g.key.vel -= clamp(impact * 0.22, 0.6, 2.4); g.key.load = true; sound.thock(clamp(impact / 10, 0.35, 1), g.key.w); }
    else sound.thud();
    anim.kick(-clamp(impact * 0.9, 3, 8.5));
    fx.dust(pos.x, pos.y + 0.03, pos.z, impact > 6 ? 6 : 3, 0.16, 0.7, 0.11);
    on.landed(g.key);
  }
  function remember() {
    if (!platform) return;
    const k = platform.key;
    if (k) {
      safe.x = clamp(pos.x, k.x - Math.max(0, k.hx - 0.32), k.x + Math.max(0, k.hx - 0.32));
      safe.z = clamp(pos.z, k.z - Math.max(0, k.hz - 0.32), k.z + Math.max(0, k.hz - 0.32));
      safe.y = TOP_Y;
      return;
    }
    const mx = (RIM.ix + RIM.ox) / 2, mz = (RIM.iz + RIM.oz) / 2; // the middle of the rim he walks on
    safe.x = clamp(pos.x, -mx, mx); safe.z = clamp(pos.z, -mz, mz);
    if (Math.abs(pos.x) >= RIM.ix - 0.1) safe.x = Math.sign(pos.x) * mx; else safe.z = Math.sign(pos.z) * mz;
    safe.y = RIM.y;
  }
  function splat() {
    go("splat"); vel.set(0, 0, 0); leave(); combo = false;
    anim.flatten();
    sound.splat(); cam.shake(0.22);
    fx.dust(pos.x, pos.y + 0.05, pos.z, 6, 0.2, 0.8, 0.12);
    fx.stars(pos.x, pos.y + 0.5, pos.z);
    on.fell();
  }
  function windUp() {
    combo = false; go("slamWind"); vel.set(0, 0, 0); sound.wind();
  }

  function play(dt: number, inp: Controls) {
    let mx = inp.x, mz = inp.z;
    const push = Math.hypot(mx, mz);
    if (push > 1) { mx /= push; mz /= push; }
    if (stun > 0) { stun -= dt; mx = mz = 0; }
    if (teeter > 0) teeter -= dt;
    if (locked || combo) mx = mz = 0;
    const dvx = mx * MAX_SPEED - vel.x, dvz = mz * MAX_SPEED - vel.z, dv = Math.hypot(dvx, dvz);
    const most = (grounded ? (push > 0.01 ? ACC : GRIP) : AIR) * dt;
    const f = dv <= most ? 1 : most / dv;
    vel.x += dvx * f; vel.z += dvz * f;

    if (inp.jump) buffer = BUFFER; else buffer -= dt;
    if (grounded) coyote = COYOTE; else coyote -= dt;
    // Two quick taps with one thumb is a lot to ask of a touch screen. There, Slam pressed while standing
    // starts a hop straight up, and the slam follows by itself at the top. Jump, then Slam, still works too.
    const assist = inp.slam && inp.slamTouch && grounded && !locked && stun <= 0 && !inp.jump;
    if (assist) { combo = true; buffer = BUFFER; vel.x = vel.z = 0; }
    if (buffer > 0 && coyote > 0 && stun <= 0 && !locked) {
      if (platform?.key) platform.key.vel -= 0.9;
      leave();
      vel.y = JUMP; coyote = buffer = 0; yelped = false; jumped = true; stats.jumps++;
      anim.kick(4.5);
      sound.jump();
      fx.dust(pos.x, pos.y + 0.03, pos.z, 3, 0.12, 0.5, 0.09);
    }
    if (!grounded && vel.y > CUT && !inp.jumpHeld && !combo) vel.y = CUT; // let go early for a slightly lower hop
    if (combo && !grounded && vel.y <= 1.4) { windUp(); return; }
    if (inp.slam && !locked && !assist) {
      if (!grounded && coyote <= 0) { windUp(); return; }
      if (!inp.slamTouch) on.slammedOnGround();
    }

    const sx = pos.x, sz = pos.z;
    pos.x += vel.x * dt; pos.z += vel.z * dt;
    if (grounded) {
      let g = physics.groundAt(pos.x, pos.z, 0.07);
      // At the edge of a key he digs his heels in and wobbles. Only a steady push carries him over, so
      // walking into a gap is a choice and not a slip. Jumping is never held back.
      const k = platform?.key;
      if (k && !k.broken && !g && edgeT < EDGE) {
        const lx = k.hx + 0.0699, lz = k.hz + 0.0699;
        const cx = clamp(pos.x, k.x - lx, k.x + lx), cz = clamp(pos.z, k.z - lz, k.z + lz);
        edge.x = Math.sign(pos.x - cx); edge.z = Math.sign(pos.z - cz);
        pos.x = cx; pos.z = cz;
        if (vel.x * edge.x > 0) vel.x = 0;
        if (vel.z * edge.z > 0) vel.z = 0;
        edgeT = mx * edge.x + mz * edge.z > 0.35 ? edgeT + dt : 0;
        if (teeter <= 0) on.teetered();
        teeter = 0.2;
        g = physics.groundAt(pos.x, pos.z, 0.07);
      } else if (g && teeter <= 0) edgeT = 0;
      if (!g || g.y < pos.y - 0.3) { leave(); return; }
      if (platform?.key !== g.key) { if (platform?.key) platform.key.load = false; if (g.key) g.key.load = true; }
      platform = g; pos.y = lastGroundY = g.y; vel.y = 0;
      stats.walked += Math.hypot(pos.x - sx, pos.z - sz);
      groundT += dt;
      if (groundT > 0.12) remember();
      return;
    }

    const before = pos.y;
    vel.y -= (vel.y < 0 ? GRAVITY * 1.25 : GRAVITY) * dt;
    pos.y += vel.y * dt;
    // a near miss is nudged onto the key: the rows are staggered, so a straight hop often lines up with a gap
    if (jumped && vel.y < 0 && pos.y > TOP_Y - 0.05 && pos.y < TOP_Y + 0.6 && !physics.groundAt(pos.x, pos.z, 0.07)) {
      const n = physics.nearestTop(pos.x, pos.z, vel.x, vel.z, 0.4);
      if (n) { const m = Math.min(n.d, 3.6 * dt) / n.d; pos.x += (n.x - pos.x) * m; pos.z += (n.z - pos.z) * m; }
    }
    // landing is tested before the walls, or a fast fall onto a key would be shoved off its edge
    if (vel.y <= 0) {
      const top = physics.groundAt(pos.x, pos.z, 0.07);
      if (top && before >= top.y - 0.12 && pos.y <= top.y) { land(top); return; }
      const floor = physics.floorY(pos.x, pos.z);
      if (pos.y <= floor) { pos.y = floor; splat(); return; }
    }
    physics.resolveSides(pos, vel, R, H * 0.8);
    if (vel.y > 0 || pos.y >= lastGroundY - 0.5) return;
    const g = physics.groundAt(pos.x, pos.z, 0.07);
    if (g && g.y <= pos.y + 0.02) return;
    combo = false; go("plunge"); leave(); // past saving
    if (!yelped) { yelped = true; sound.yelp(); }
  }

  function slamLand(g: Ground) {
    pos.y = g.y;
    if (g.key?.section) {
      leave(); go("enter"); vel.set(0, -6.5, 0);
      on.broke(g.key, pos.x - g.key.x, pos.z - g.key.z);
      return;
    }
    platform = g; grounded = true; locked = jumped = false; lastGroundY = g.y; groundT = 0;
    vel.set(0, 0, 0); go("play"); stun = 0.3; anim.kick(-11);
    if (g.key) { g.key.vel -= 5.5; g.key.load = true; }
    on.hit(pos.x, pos.y, pos.z, g.key);
  }

  return {
    pos, vel, stats, edge, placeOn,
    get state() { return state; },
    get stateT() { return stateT; },
    get grounded() { return grounded; },
    get key() { return platform?.key ?? null; },
    get stun() { return stun; },
    get visible() { return visible; },
    get airborne() { return state === "play" && !grounded; },
    get teetering() { return teeter > 0 && grounded && state === "play"; },

    step(dt: number, inp: Controls) {
      stateT += dt;
      switch (state) {
        case "play": play(dt, inp); break;
        case "slamWind": // the short hang and flip before the drop
          vel.set(0, 0, 0); pos.y += 1.3 * dt;
          if (stateT >= 0.15) { go("slam"); vel.set(0, -SLAM, 0); }
          break;
        case "slam": {
          const before = pos.y;
          pos.y += vel.y * dt;
          const g = physics.groundAt(pos.x, pos.z, 0.1);
          if (g && before >= g.y - 0.12 && pos.y <= g.y) { slamLand(g); break; }
          const floor = physics.floorY(pos.x, pos.z);
          if (pos.y <= floor) { pos.y = floor; cam.shake(0.3); splat(); break; }
          physics.resolveSides(pos, vel, R, H * 0.8);
          break;
        }
        case "plunge": { // falling between keys, or off the board
          const k = Math.exp(-4 * dt);
          vel.x *= k; vel.z *= k; vel.y -= GRAVITY * 1.1 * dt;
          pos.addScaledVector(vel, dt);
          const floor = physics.floorY(pos.x, pos.z);
          if (pos.y <= floor) { pos.y = floor; splat(); break; }
          physics.resolveSides(pos, vel, R * anim.scale, 0.3);
          break;
        }
        case "splat":
          if (stateT >= 0.55) { fx.poof(pos.x, pos.y + 0.2, pos.z); visible = false; placed = false; go("respawn"); }
          break;
        case "respawn": // reappears above the last safe spot and drops onto it
          if (!placed && stateT >= 0.28) {
            placed = true;
            pos.set(safe.x, safe.y + 1.5, safe.z); vel.set(0, 0, 0);
            visible = true; anim.size(0.05); anim.stretch(0.2);
            fx.sparkle(pos.x, pos.y + 0.25, pos.z, GOLD, 10);
            sound.respawn();
          }
          if (placed && stateT >= 0.5) { go("play"); grounded = jumped = combo = yelped = false; coyote = 0; locked = true; lastGroundY = safe.y; }
          break;
        case "enter": // through the broken key, into the section
          vel.y -= GRAVITY * dt; pos.y += vel.y * dt;
          if (pos.y < -0.7) { visible = false; go("inside"); }
          break;
        case "exit": // launched back out; he lands on the mended key
          vel.y -= GRAVITY * dt; pos.y += vel.y * dt;
          if (vel.y >= 0 || pos.y > TOP_Y + 0.08) break;
          if (exitKey) fracture.finish(exitKey);
          go("play"); land(physics.groundAt(pos.x, pos.z, 0.2) ?? { key: exitKey, y: TOP_Y }); anim.cheer();
          on.surfaced();
          break;
        default: break; // "inside": waiting under a key; "arrive": falling in from the main page (arrival.ts moves him)
      }
    },

    /** Pops back out of an opened key. */
    exit(key: Key) {
      exitKey = key; leave(); combo = false;
      pos.set(key.x, 0.15, key.z); vel.set(0, 9.3, 0);
      visible = true; anim.size(0.4); go("exit");
      if (key.tint) fx.sparkle(key.x, TOP_Y + 0.3, key.z, key.tint, 12);
    },
    /** Without the player steering: he appears above a key and slams it. */
    slamOnto(key: Key) {
      if (visible) fx.poof(pos.x, pos.y + 0.25, pos.z);
      leave();
      pos.set(key.x, TOP_Y + 3.6, key.z); vel.set(0, -SLAM * 0.7, 0);
      visible = true; anim.size(0.2); locked = combo = false; stun = 0; go("slam");
      sound.wind();
    },
    /** In a section already, with no show. */
    hide(key: Key) {
      leave(); combo = false; visible = false;
      pos.set(key.x, PLATE_Y - 0.8, key.z); vel.set(0, 0, 0); go("inside");
    },
    /** Falling in from the main page: something else moves him until `arrived`. */
    arrive() { leave(); visible = true; go("arrive"); },
    /** He has hit the key he fell onto, and lies there for a moment (`flat`, seconds). */
    arrived(key: Key, flat: number) {
      placeOn(key);
      key.vel -= 9; stun = flat;
      anim.flatten();
    },
    /** The height the camera should track: the ground, not every hop. */
    camY() {
      if (state === "plunge" || state === "splat") return Math.max(pos.y, -0.6);
      if (state === "enter" || state === "inside" || state === "exit") return TOP_Y;
      return grounded ? pos.y : Math.min(lastGroundY, Math.max(pos.y, lastGroundY - 0.4));
    },
  };
}
export type Char = ReturnType<typeof createChar>;
