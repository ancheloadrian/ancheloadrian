import * as THREE from "three";
import { roundedFont } from "../../scene/fonts";
import { sections, type SectionId } from "../sections";
import type { Session } from "../session";
import { sound } from "../sound";
import { createAnim } from "./anim";
import { createArrival } from "./arrival";
import { createBoard, type Key } from "./board";
import { createCam } from "./cam";
import { createChar } from "./char";
import { PAL, TOP_Y } from "./config";
import { blend, createDaylight, type Look } from "./daylight";
import { createFracture } from "./fracture";
import { GOLD, WHITE, createFx } from "./fx";
import { createGuide } from "./guide";
import { IDLE, createInput, type Handles } from "./input";
import { createLabel } from "./label";
import { createPhysics } from "./physics";
import { clamp, createTweens, ease, lerp } from "./util";

/* The keyboard as a place: one scene, one loop, and the scenes that lead into a section and out again.
   The session (../session.ts) says what the visitor wants; this plays it. */

export type WorldOptions = {
  /** The page, for its font and size; the box for the picture and the touch controls; the label over a key,
      the row of keys at the top and the intro. */
  root: HTMLElement;
  handles: Handles;
  label: HTMLElement;
  dock: HTMLElement;
  intro: HTMLElement;
  session: Session;
  /** prefers-reduced-motion: no cutscenes, no shaking. */
  calm: boolean;
  /** Aborting it takes the world down, at whatever point it has reached. */
  signal: AbortSignal;
  /** The browser took the graphics away, and then gave them back: build a new world. */
  onLost: () => void;
  onRestored: () => void;
};

/** What the session can ask for. */
export type World = {
  start(guided: boolean): void;
  /** Thock appears over a section's key and slams it, as soon as he is on his feet. */
  travel(id: SectionId): void;
  /** Inside a section already: the key is broken, Thock under it. */
  inside(id: SectionId): void;
  swap(from: SectionId, to: SectionId): void;
  /** Out of a section again. */
  surface(id: SectionId): void;
  /** Falling in from the main page. */
  arrive(): void;
  /** Nobody is looking (a section covers the board). */
  sleep(on: boolean): void;
  mark(opened: ReadonlyArray<SectionId>): void;
};

/** The physics run at 120 steps a second, whatever the screen does. */
const STEP = 1 / 120;
/** Drawing-buffer budget in device pixels, the same as on the main page (scene/stage.ts). */
const PIXEL_BUDGET = 5.0e6;

/** Hands the main thread back between the heavy steps of building the scene. */
const breathe = () => new Promise<void>((done) => setTimeout(done));

/** null: there is no WebGL here. */
export async function createWorld(o: WorldOptions): Promise<World | null> {
  const { session, calm, signal } = o;
  const font = roundedFont(o.root);
  // the keycaps' letters are painted once, so give the font a moment to arrive
  await Promise.race([Promise.all([700, 800].map((w) => document.fonts.load(`${w} 40px ${font}`))).catch(() => {}), new Promise((done) => setTimeout(done, 1200))]);
  if (signal.aborted) return null;

  // Every world brings its own canvas and takes it away again, with all it holds on the graphics card:
  // the page may stay in memory for a while after the visitor has left it.
  const canvas = document.createElement("canvas");
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  o.handles.board.append(canvas);
  signal.addEventListener("abort", () => {
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }, { once: true });
  const touch = !!session.view.touch;
  renderer.shadowMap.enabled = true;
  renderer.setClearColor(PAL.mat, 1);

  const scene = new THREE.Scene();
  const soft = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  sun.position.set(-13, 26, 13);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 13, bottom: -13, near: 4, far: 70 });
  sun.shadow.mapSize.setScalar(touch ? 1024 : 2048);
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = touch ? 1 : 1.6;
  scene.add(soft, sun, sun.target);

  const tweens = createTweens();
  const board = createBoard(scene, renderer.capabilities.getMaxAnisotropy(), font);
  await breathe();
  if (signal.aborted) return null;
  const physics = createPhysics(board);
  const fx = createFx(scene, physics);
  const cam = createCam(tweens, calm);
  const fracture = createFracture(scene, board, physics, tweens);
  fracture.warm();
  const anim = createAnim(scene, physics, fx, cam);
  await breathe();
  if (signal.aborted) return null;

  let freeze = 0; // the freeze-frame on a big hit, in seconds
  let asleep = false;
  let wish: { id: SectionId; left: number } | null = null; // a section to open once Thock is on his feet
  const playing = () => session.view.mode === "play";

  /* ------------------------------------------------------------ light */
  const daylight = createDaylight();
  let look: Look = daylight.look(), dim = 1, lookIn = 20;
  /** `dim` darkens the room while a key is open; what is under it comes from the time of day. */
  function setLight() {
    soft.intensity = look.soft * dim; sun.intensity = look.light * dim;
    const { uGlow, uPool, uLamp } = board.light;
    uGlow.value = look.glow + (1 - dim) * 0.12;
    uPool.value = look.pool;
    uLamp.value.w = look.lamp * dim;
  }
  function setLook(l: Look) {
    look = l;
    soft.color.copy(l.sky); soft.groundColor.copy(l.ground); sun.color.copy(l.sun);
    board.deskMat.color.copy(l.mat); board.light.uGlowC.value.copy(l.tint);
    board.setNight(l.keys); anim.setNight(l.keys);
    session.night(l.keys > 0.18);
    setLight();
  }
  function dimTo(to: number, dur: number) {
    const from = dim;
    tweens.cancel("dim");
    tweens.add({ dur, ease: ease.inOutQuad, tag: "dim", update: (e) => { dim = lerp(from, to, e); setLight(); } });
  }
  /** The Fn key steps the desk light: Colombo's time, day, night. The new light spreads over about a second. */
  function switchLight() {
    session.toast(daylight.next());
    const a = look, b = daylight.look();
    tweens.cancel("look");
    tweens.add({ dur: calm ? 0.01 : 0.9, ease: ease.inOutQuad, tag: "look", update: (e) => setLook(blend(a, b, e)) });
    lookIn = 2;
  }

  /* ------------------------------------------------------------ what Thock sets off */
  const buzz = (pattern: number | number[]) => { if (session.view.touch && sound.enabled && !calm) navigator.vibrate?.(pattern); };

  /** A slam on a section key: crack, shatter, fall in, hand over to the page. */
  function breakKey(key: Key, lx: number, lz: number) {
    const { section, tint, x, z } = key;
    if (!section || !tint) return;
    session.breaking(section.id);
    guide.skip();
    key.opened = true; key.flash = 1;
    freeze = calm ? 0 : 0.09;
    fracture.crack(key, lx, lz);
    sound.impact(true); sound.crack();
    cam.shake(0.95);
    buzz([16, 60, 36]);
    if (!calm) fx.flash(x, TOP_Y + 0.9, z, tint, 4.3, 0.3);
    fx.ring(x, TOP_Y, z, 3.6, tint, 0.5);
    board.ripple(x, z, 1);
    board.ring(x, z, tint, 2.1, { speed: 20, reach: 36, width: 1.5 }); // the section's colour runs out to the edges of the board
    tweens.after(0.1, () => {
      fracture.shatter(key);
      sound.shatter();
      fx.burst(x, TOP_Y, z, tint, 26);
      fx.dust(x, TOP_Y, z, 10, 0.5, 1.4, 0.2);
      fx.ring(x, TOP_Y, z, 5.2, WHITE, 0.6);
    });
    dimTo(0.45, 0.4);
    tweens.after(0.36, () => cam.dive(key, 0.85));
    tweens.after(0.64, () => { sound.open(); session.opening(section.id, cam.project(x, 0.3, z)); });
  }
  /** A slam on anything else: the key bottoms out, the board ripples, nothing breaks. */
  function heavy(x: number, y: number, z: number, key: Key | null) {
    freeze = calm ? 0 : 0.045;
    sound.impact(false);
    if (key) sound.thock(1, key.w);
    cam.shake(0.5);
    buzz(12);
    fx.ring(x, y, z, 2.6, WHITE, 0.4);
    fx.dust(x, y + 0.04, z, 9, 0.3, 1.1, 0.16);
    fx.sparkle(x, y + 0.1, z, GOLD, 6);
    if (!calm) fx.flash(x, y + 0.7, z, WHITE, 1.4, 0.2);
    board.ripple(x, z, 0.75);
    board.ring(x, z, null, 0.55, { speed: 13, reach: 8, width: 1.1 });
  }
  /** Every key has been opened: they light up in turn, with confetti in their colours, and a card says what to do next. */
  let celebrated = false;
  function celebrate() {
    if (celebrated || !playing()) return;
    celebrated = true;
    sound.finish();
    const { x, y, z } = char.pos;
    sections.forEach((s, i) => tweens.after(i * 0.07, () => {
      const k = board.of(s.id);
      k.flash = 1; k.vel = 2.2;
      board.ring(k.x, k.z, k.tint, 1.5, { speed: 12, reach: 9, width: 1 });
      fx.burst(x, y + 0.5, z, k.tint ?? WHITE, 7);
    }));
    fx.ring(x, y, z, 4.4, GOLD, 0.6);
    board.ripple(x, z, 0.8);
    anim.cheer();
    guide.skip();
    tweens.after(0.7, () => session.celebrate());
  }

  const char = createChar({
    physics, anim, fx, cam, fracture,
    on: {
      landed: (key) => guide.landed(key),
      fell: () => guide.fell(),
      teetered: () => guide.teetered(),
      slammedOnGround() { sound.deny(); guide.slammedOnGround(); },
      broke: breakKey,
      hit(x, y, z, key) {
        heavy(x, y, z, key);
        if (key?.code === "Fn") switchLight(); else guide.slammedPlainKey();
      },
      surfaced() { input.drop(); if (session.surfaced()) tweens.after(0.5, celebrate); },
    },
  });
  const guide = createGuide(session, char, tweens, signal);
  const input = createInput({
    handles: o.handles, signal, playing,
    pressed(code) { if (code === "KeyM") session.toggleSound(); board.tap(code); },
    touched: () => session.touch(true),
    stickToWorld: cam.stickToWorld, gridAngles: cam.gridAngles(),
  });
  const label = createLabel(o.label, o.handles.slam, o.dock, board, char, cam, session);
  const space = board.key("Space");
  const arrival = createArrival({ space, char, anim, fx, cam, board, tweens, heavy });
  char.placeOn(space);
  setLook(look);

  /* ------------------------------------------------------------ size */
  let vw = 0, vh = 0, stale = true;
  let softness = 1; // less than 1 on a device that can't keep up (govern)
  const sharpen = () => renderer.setPixelRatio(Math.max(1, Math.min(window.devicePixelRatio || 1, touch ? 1.75 : 2, Math.sqrt(PIXEL_BUDGET / (vw * vh))) * softness));
  /** At the start of a frame, never from the observer itself: a resize clears the canvas, and the picture
      that follows has to land in the same frame. */
  function measure() {
    stale = false;
    const w = window.innerWidth, h = window.innerHeight;
    if (w !== vw || h !== vh) { vw = w; vh = h; sharpen(); renderer.setSize(vw, vh, false); cam.resize(vw, vh); }
    label.measure();
    // on a phone held upright the intro is a sheet over the bottom of the screen: lift the board clear of it
    const r = o.intro.getBoundingClientRect(), sheet = r.top > 40 && getComputedStyle(o.intro).overflowY !== "visible";
    if (session.view.mode === "intro") cam.setTitleLift(sheet ? clamp(0.5 - r.top / vh / 2 - 0.02, 0, 0.36) : null);
  }
  const resized = new ResizeObserver(() => { stale = true; });
  resized.observe(o.root);
  resized.observe(o.intro);

  /* ------------------------------------------------------------ the loop */
  /** Keeps it smooth: when frames stay slow, draw fewer pixels, then drop the cast shadows. A step is kept
      only if frames really got faster for it: a phone saving power draws 30 frames a second whatever it is
      given, and blurring the picture for it would buy nothing. Automated captures stay sharp. */
  const gov = { on: !navigator.webdriver, avg: 16, t: 0, frames: 0, wait: 0, steps: 0, sharp: true, undo: null as (() => void) | null, before: 0 };
  function govern(ms: number) {
    if (!gov.on || ms > 1500) return; // longer than that is a page in the background, not a slow frame
    const d = Math.min(ms, 220);
    gov.avg += (d - gov.avg) * Math.min(1, d / 450);
    gov.t += d; gov.frames++;
    if ((gov.wait -= d) > 0) return;
    if (gov.undo && gov.avg > gov.before * 0.9) { // not even a tenth faster: take it back
      gov.undo(); gov.undo = null; gov.wait = 1200;
      if (gov.sharp) gov.sharp = false; else gov.on = false;
      return;
    }
    gov.undo = null;
    if (gov.t < 2600 || gov.frames < 14 || gov.avg < 29) return;
    gov.before = gov.avg; gov.wait = 2600;
    if (gov.sharp && renderer.getPixelRatio() > 1.01 && gov.steps < 2) {
      gov.steps++;
      softness *= 0.78; sharpen();
      gov.undo = () => { softness /= 0.78; sharpen(); };
    } else if (sun.castShadow) {
      gov.sharp = false;
      sun.castShadow = false;
      gov.undo = () => { sun.castShadow = true; };
    } else gov.on = false;
  }

  let clock = 0, behind = 0;
  function tick(real: number) {
    const dt = freeze > 0 ? real * 0.04 : real;
    freeze -= real;
    clock += dt;
    const live = playing(), wanted = input.poll();
    if (!live) input.used();
    behind += dt;
    for (let n = 0; behind >= STEP; n++) {
      if (n === 8) { behind = 0; break; } // too far behind to catch up
      char.step(STEP, live ? wanted : IDLE);
      input.used();
      board.update(STEP, clock);
      fracture.update(STEP);
      behind -= STEP;
    }
    arrival.update(real);
    anim.update(dt, clock, char);
    fx.update(dt);
    tweens.update(real, dt);
    cam.update(real, clock, char, char.camY());
    if (live) guide.update();
    label.update();
    if (wish && live) {
      if (char.state === "play") {
        const key = board.of(wish.id);
        wish = null;
        guide.skip();
        char.slamOnto(key); cam.hurry(0.7);
      } else if ((wish.left -= real) <= 0) wish = null;
    }
    board.light.uLamp.value.x = char.pos.x; board.light.uLamp.value.y = char.pos.z;
    if ((lookIn -= real) <= 0) { lookIn = 20; setLook(daylight.look()); }
  }
  const draw = () => renderer.render(scene, cam.camera);

  let raf = 0, last = 0, lost = false;
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const ms = now - last;
    last = now;
    if (asleep || lost || ms <= 0) return;
    if (stale) measure();
    tick(Math.min(ms / 1000, 0.05));
    draw();
    govern(ms);
  }
  signal.addEventListener("abort", () => { cancelAnimationFrame(raf); resized.disconnect(); }, { once: true });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; o.onLost(); }, { signal });
  canvas.addEventListener("webglcontextrestored", o.onRestored, { signal });

  // size everything and compile the shaders before the first frame, off the main thread where the browser can
  measure();
  await Promise.race([renderer.compileAsync(scene, cam.camera).catch(() => {}), new Promise((done) => setTimeout(done, 4000))]);
  if (signal.aborted) return null;
  cam.update(0, 0, char, char.camY());
  anim.update(1 / 60, 0, char);
  draw();
  last = performance.now();
  raf = requestAnimationFrame(frame);

  const world: World = {
    start(guided) {
      arrival.finish();
      input.drop();
      if (guided) { cam.toPlay(char.pos, calm ? 0.01 : 1.5); guide.begin(); }
      else { guide.skip(); tweens.cancel("cam"); cam.follow(); cam.hurry(0.6); }
    },
    travel(id) { wish = { id, left: 3 }; },
    inside(id) {
      const key = board.of(id);
      arrival.finish(); guide.skip();
      tweens.cancel("dim");
      fracture.open(key); char.hide(key); cam.dived(key);
      key.opened = true; dim = 0.45; setLight();
    },
    swap(from, to) {
      fracture.whole(board.of(from));
      world.inside(to);
    },
    surface(id) {
      const key = board.of(id);
      world.sleep(false);
      dimTo(1, 0.7);
      tweens.after(0.14, () => cam.surface(key, calm ? 0.01 : 0.8));
      tweens.after(calm ? 0.05 : 0.46, () => {
        sound.rebuild();
        char.exit(key);
        fracture.mend(key, 0.46, () => {
          key.flash = 1; key.vel = 2.4;
          sound.thock(0.9, 1);
          board.ring(key.x, key.z, key.tint, 1.1, { speed: 11, reach: 9 });
          fx.ring(key.x, TOP_Y, key.z, 2.2, key.tint ?? WHITE, 0.4);
        });
      });
    },
    arrive: () => arrival.begin(() => session.landed()),
    sleep(on) { asleep = on; last = performance.now(); },
    mark(ids) { ids.forEach((id) => { board.of(id).opened = true; }); },
  };
  // In development the game can be stepped by hand, for checks and captures on computers too slow to play
  // it: __keyboard.hold(), then __keyboard.advance(seconds). See docs/keyboard.md.
  if (process.env.NODE_ENV === "development") {
    Object.assign(window, {
      __keyboard: {
        session, char, cam, board, daylight, setLook,
        hold(on = true) { asleep = on; last = performance.now(); },
        advance(sec: number) {
          if (stale) measure();
          for (let n = Math.max(1, Math.round(sec * 60)); n > 0; n--) tick(1 / 60);
          draw();
        },
      },
    });
  }
  return world;
}
