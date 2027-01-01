import * as THREE from "three";
import { Thock, THOCK_H, THOCK_MID, THOCK_W } from "./thock";
import { MacBook, softShadowTexture } from "./macbook";
import { PROP_SPAN, makeClapper, makeCursor, poseClapper, poseCursor } from "./props";
import { setupRenderer, addStudio } from "./lighting";
import { quadMatrix } from "./projection";
import { LAST_HIT, type WayDown } from "../keyboard/handover";
import { TAKEOFF, getLayout, getTimeline, panelOnScreen, syncTimeline, type Box } from "../timeline";
import { screenFocus } from "../screens/screen";
import { SCREEN_H, SCREEN_W } from "../screens/tokens";

/* The one WebGL stage behind the landing screen and the process section.
   Objects are placed in screen space: each frame the DOM slots (landing) and
   the workspace panel (process) are turned into world positions and sizes,
   so the 3D always sits exactly where the layout says.

   Thock stands on the headline, jumps down to the MacBook as the story
   starts (the scroll scrubs the jump), and keeps the laptop company through
   the chapters: hopping at each step, reaching toward the screen, turning to
   wave at the end of a chapter.

   Scroll sync: the canvas is --lead taller than the screen and travels with
   the page until Thock's take-off point (CSS: .stage, sticky with a negative
   top), then pins. So while he stands on the headline, he and the floating
   props are moved by the browser's own scrolling and cannot lag behind the
   letters; script only places things that are already in motion. Everything
   below works in canvas pixels: `canvasTop` is where the canvas is on screen. */

export const FOV = 15;
export const CAM_Z = 16;
const D2R = Math.PI / 180;
/** Thock's resting pose on the landing screen: a little turned, leaning in a touch. */
export const HERO_LOOK = { yaw: -0.2, pitch: 0.08 };
/** Depth of the landing slots in front of the laptop plane. */
const HERO_Z = 1.2;
/** Depth of the floating props (the posters are framed from the same distance). */
export const PROP_Z = 0.6;
/** The jump, as fractions of the landing screen scrolled away: take-off, touch-down, settled. */
const P_TO = TAKEOFF, P_LAND = 0.72, P_END = 0.82;
/** How far each hit rocks him (rad). The first two make him cheer instead while he stands still, and
    the one after these (LAST_HIT) knocks him off. */
const ROCKS = [0.14, 0.14, 0.24, 0.44];
/** Knocked off: seconds of losing his balance and how far he has tipped over by then (rad); then gravity
    (screens per second²), how fast he turns over (rad/s), and the edge of the boot he tips over (his units). */
const TIP = 0.66, TIPPED = 1.05, GRAVITY = 3.6, TURN = 6.5, BOOT = 0.15;
/** Drawing-buffer budget in device pixels (the canvas is a little taller than the screen). */
const PIXEL_BUDGET = 5.0e6;
/** Resolution steps for devices that can't hold the frame rate (see govern). */
const SHARPNESS = [1, 0.8, 0.65];

/** The workspace arrangement, in the laptop's space (origin: base centre, bottom). */
export const WORK = {
  pitch: 19 * D2R,
  yaw: 14 * D2R,
  /** Thock on the desk to the laptop's right, turned three-quarters to the viewer. */
  thock: { x: 1.5, z: 0.2, yaw: -38 * D2R, s: 2.05 },
  /** During the chapters the camera pushes in on the screen and Thock steps in closer. */
  thockClose: { x: 1.3, z: 0.4, s: 1.85 },
  lid: 106 * D2R,
  /** Display centre in laptop space (for the push-in). */
  screen: { x: 0, y: 0.72, z: -0.8 },
};

/** Phones: during the chapters the camera frames the display, nearly face on, and Thock
    stands on the desk in front of the laptop's right half, below the display. */
export const COMPACT = {
  yaw: 6 * D2R,
  thock: { x: 0.36, s: 0.95, yaw: -30 * D2R },
};
/** The laptop's lid in its own space: hinge line, length, half width. */
const LID = { y: 0.07, z: -0.63, len: 1.31, hw: 0.95 };
/** How far in front of the base (front edge at z = 0.66) Thock stands at scale s. */
const frontZ = (s: number) => 0.66 + 0.28 * s;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t: number) => {
  const c1 = 1.5, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/** 2D extent of points in laptop space after the workspace rotation, at unit scale
    (orthographic approximation), for fitting them into the panel. */
function extentOf(pts: THREE.Vector3[], yaw: number) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(WORK.pitch, yaw, 0, "YXZ"));
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of pts) {
    p.applyQuaternion(q);
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
  }
  return { w: maxX - minX, h: maxY - minY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
}
const lidCorners = () => {
  const out: THREE.Vector3[] = [];
  for (const x of [-LID.hw, LID.hw]) {
    out.push(new THREE.Vector3(x, LID.y, LID.z));
    out.push(new THREE.Vector3(x, LID.y + LID.len * Math.sin(WORK.lid), LID.z + LID.len * Math.cos(WORK.lid)));
  }
  return out;
};

/** The whole workspace (laptop, with Thock beside it): what the panel shows when he lands. */
export function workspaceExtent() {
  const pts: THREE.Vector3[] = [];
  for (const x of [-0.95, 0.95]) for (const y of [0, 0.07]) for (const z of [-0.66, 0.66]) pts.push(new THREE.Vector3(x, y, z));
  pts.push(...lidCorners());
  const t = WORK.thock;
  const hw = (THOCK_W / 2) * t.s * 0.92, hh = THOCK_H * t.s * 1.04, d = 0.2 * t.s;
  for (const dx of [-hw, hw]) for (const y of [0, hh]) for (const dz of [-d, d]) pts.push(new THREE.Vector3(t.x + dx, y, t.z + dz));
  return extentOf(pts, WORK.yaw);
}

/** The phone close-up: the lid, and Thock in front of the base (with room for his shadow and a wave). */
export function closeExtent() {
  const pts = lidCorners();
  const t = COMPACT.thock, z = frontZ(t.s);
  const hw = (THOCK_W / 2) * t.s, hh = THOCK_H * t.s * 1.12;
  for (const dx of [-hw, hw]) for (const y of [0, hh]) pts.push(new THREE.Vector3(t.x + dx, y, z));
  pts.push(new THREE.Vector3(t.x, 0, z + 0.24 * t.s));
  return extentOf(pts, COMPACT.yaw);
}

/** Where Thock stands in the workspace, relative to the laptop; `close` 0…1 steps him in for the chapters. */
export function thockSpot(close = 0) {
  const a = WORK.thock, b = WORK.thockClose;
  const l = (u: number, v: number) => u + (v - u) * close;
  return { x: l(a.x, b.x), z: l(a.z, b.z), s: l(a.s, b.s) };
}

type Spot = { x: number; z: number; s: number };

/** Phones: his way from beside the laptop to in front of it. He steps forward first, then
    in, so he walks round the laptop's corner instead of through it. */
export function compactSpot(close: number): Spot {
  const a = WORK.thock, c = COMPACT.thock;
  const s = a.s + (c.s - a.s) * smooth(0, 1, close);
  return {
    x: a.x + (c.x - a.x) * smooth(0.3, 1, close),
    z: a.z + (frontZ(s) - a.z) * smooth(0, 0.3, close),
    s,
  };
}

/** Thock's pose in the workspace (soles on the desk), relative to the laptop. */
export function thockLocalMatrix(spot: Spot = thockSpot(0), yaw = WORK.thock.yaw, out = new THREE.Matrix4()) {
  return out.compose(
    new THREE.Vector3(spot.x, 0, spot.z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(spot.s, spot.s, spot.s),
  );
}

/** The display centre at unit scale after the workspace rotation (x, y only). */
function screenCentre2D() {
  const v = new THREE.Vector3(WORK.screen.x, WORK.screen.y, WORK.screen.z);
  v.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(WORK.pitch, WORK.yaw, 0, "YXZ")));
  return v;
}

export type StageOptions = {
  canvas: HTMLCanvasElement;
  overlay: HTMLElement;
  story: HTMLElement;
  reduced: boolean;
  /** Aborting it takes the stage down, at whatever point it has reached. */
  signal: AbortSignal;
  /** Hits on Thock are counted here, and the last one leads to the keyboard page. */
  way: WayDown;
  /** The first frame is on screen. */
  onReady: () => void;
  /** No WebGL here, or the graphics context was lost: show the posters. */
  onFail: () => void;
  /** The lost context came back: build a new stage. */
  onRestored: () => void;
};

/** Hands the main thread back between the heavy steps of building the scene, so scrolling
    and taps stay responsive while it loads. */
const breathe = () => new Promise<void>((done) => setTimeout(done));

export async function createStage(o: StageOptions): Promise<void> {
  if (o.signal.aborted) return;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    o.onFail();
    return;
  }
  o.signal.addEventListener("abort", () => {
    renderer.dispose();
    renderer.forceContextLoss(); // what it holds on the graphics card, at once: the page may stay in memory
  }, { once: true });
  setupRenderer(renderer);
  const scene = new THREE.Scene();
  const studio = addStudio(renderer, scene);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.set(0, 0, CAM_Z);
  camera.lookAt(0, 0, 0);
  await breathe();
  if (o.signal.aborted) return;

  const thock = new Thock(studio.env);
  scene.add(thock.root);
  await breathe();
  if (o.signal.aborted) return;

  // Workspace: the laptop, its shadow and Thock's shadow on the desk.
  const work = new THREE.Group();
  const mac = new MacBook();
  work.add(mac.root);
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x1b1b19, alphaMap: softShadowTexture("rect"), transparent: true, opacity: 0.42, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.0), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -0.004, 0.02);
  work.add(shadow);
  const footShadowMat = new THREE.MeshBasicMaterial({ color: 0x1b1b19, alphaMap: softShadowTexture("round"), transparent: true, opacity: 0, depthWrite: false });
  const footShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.48), footShadowMat);
  footShadow.rotation.x = -Math.PI / 2;
  work.add(footShadow);
  work.rotation.set(WORK.pitch, WORK.yaw, 0, "YXZ");
  scene.add(work);
  await breathe();
  if (o.signal.aborted) return;

  // Landing props
  const clapper = makeClapper();
  const cursor = makeCursor();
  scene.add(clapper, cursor);

  const fit = workspaceExtent();
  const fitClose = closeExtent();
  const thockLocal = new THREE.Matrix4();
  const sc2 = screenCentre2D();

  /* ------------------------------------------------------------ sizing */
  let vw = 0, vh = 0, dpr = 0;
  let level = 0; // index into SHARPNESS
  const halfH = (z: number) => (CAM_Z - z) * Math.tan((FOV * D2R) / 2);
  const ppu = (z: number) => vh / (2 * halfH(z));
  const toWorld = (px: number, py: number, z: number, out: THREE.Vector3) => {
    const hh = halfH(z);
    return out.set(((px / vw) * 2 - 1) * hh * (vw / vh), (1 - (py / vh) * 2) * hh, z);
  };
  /** Match the drawing buffer to the canvas. Called at the start of every frame, so a resize
      and the picture that follows it land in the same frame (a resize clears the canvas). */
  function fitCanvas() {
    const w = o.canvas.clientWidth, h = o.canvas.clientHeight;
    if (!w || !h) return vw > 0;
    const want = Math.min(window.devicePixelRatio || 1, 2);
    const d = Math.max(1, Math.min(want, Math.sqrt(PIXEL_BUDGET / (w * h))) * SHARPNESS[level]);
    if (w === vw && h === vh && d === dpr) return true;
    vw = w; vh = h; dpr = d;
    renderer.setPixelRatio(dpr);
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
    return true;
  }

  /* A phone that can't keep up gets a slightly softer picture instead of dropped frames: when
     the average frame over ~¾ s is slower than 45 fps, the canvas goes down one step. If that
     doesn't make it faster, the limit is something else (battery savers cap the frame rate),
     so the step is taken back and the question is closed. Automated captures stay sharp. */
  const gov = { on: !navigator.webdriver, frames: 0, time: 0, before: 0 };
  function govern(seconds: number) {
    if (!gov.on) return;
    if (seconds > 0.2) { gov.frames = 0; gov.time = 0; return; } // a pause, not a slow frame
    gov.frames++; gov.time += seconds;
    if (gov.frames < 40) return;
    const avg = gov.time / gov.frames;
    gov.frames = 0; gov.time = 0;
    if (gov.before > 0) {
      if (avg > gov.before * 0.88) { level--; gov.on = false; }
      gov.before = 0;
    } else if (avg > 1 / 45 && level < SHARPNESS.length - 1 && dpr > 1) {
      gov.before = avg;
      level++;
    }
  }

  /* ------------------------------------------------------------ input */
  const pointer = { x: 0, y: 0, active: false };
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
  }, { passive: true, signal: o.signal });

  /* Hit Thock (a tap or a click) and he reacts: see ROCKS. The canvas lets every tap through to the
     page, so this listens on the window: a press and release on him, without a scroll in between (a
     scroll cancels the pointer) and not on a link or button that happens to be there. */
  const press = { x: 0, y: 0, at: -1 };
  let delight = 0; // seconds left of looking at whoever tapped
  window.addEventListener("pointerdown", (e) => {
    press.x = e.clientX; press.y = e.clientY; press.at = e.isPrimary && e.button === 0 ? e.timeStamp : -1;
  }, { passive: true, signal: o.signal });
  window.addEventListener("pointerup", (e) => {
    if (press.at < 0 || e.timeStamp - press.at > 500 || Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12) return;
    if (!visible || fall >= 0) return;
    if (e.target instanceof Element && e.target.closest("a, button, [role=dialog]")) return;
    const on = onThock(e.clientX, e.clientY);
    if (!on) return;
    const n = o.way.hit();
    over = on.at < 0 ? 1 : -1; // away from the finger
    if (n >= LAST_HIT) {
      if (o.reduced) { o.way.follow(); return; } // no fall: the page simply changes
      const { panel } = getLayout(), beside = jumped >= 1 && panel; // he has landed by the laptop
      const room = (side: number) => (side > 0 ? (beside ? beside.x + beside.w : vw) - on.x : on.x) / on.w; // in Thocks
      if (beside) over = 1; // away from the laptop: its screen is HTML on top of this canvas, and would cut him
      else if (room(over) < 1.25) over = -over;
      give = clamp01((room(over) - 0.7) / 0.55);
      hold = jumped > 0 && jumped < 1 ? 0 : TIP;
      fall = 0;
      thock.knock(-over * 0.3);
      thock.kick(4);
      return;
    }
    if (o.reduced) return;
    delight = 1.3;
    const busy = thock.flight > 0 && thock.flight < 1; // the scroll has his arms and legs: about to jump, or in it
    if (n > 2 || busy) thock.knock(-over * ROCKS[n - 1]);
    else { thock.cheer(); thock.hop(); }
  }, { passive: true, signal: o.signal });
  let fall = -1; // seconds since he was knocked off; −1: he is on his feet
  let over = 1; // the way he goes over: 1 to the right of the screen
  let give = 1; // how far he may travel that way: with little room his boots slip out from under him instead
  let hold = TIP; // how long he keeps his balance: not at all in the middle of the jump
  let jumped = 0; // how far he is from the headline (0) to the laptop (1)
  let gone = false; // out of the bottom of the screen
  /** If a point of the screen is on him: where (−1 his left edge, 1 his right), his middle and his width in px. */
  function onThock(x: number, y: number) {
    const r = thock.root, unit = ppu(r.position.z);
    const feet = r.position.clone().project(camera);
    const fx = ((feet.x + 1) / 2) * vw, fy = ((1 - feet.y) / 2) * vh + canvasTop;
    const w = THOCK_W * r.scale.x * unit, h = THOCK_H * r.scale.y * unit;
    return Math.abs(x - fx) < w * 0.5 && y < fy + h * 0.08 && y > fy - h * 1.05 ? { at: (x - fx) / (w * 0.5), x: fx, w } : null;
  }

  /* ------------------------------------------------------------ state */
  let visible = true;
  let last = performance.now();
  let clock = 0;
  let lastStep = "";
  let waved = false;        // one wave per greeting or glance
  let firstWave = !o.reduced;
  // Rendering pauses while the story is out of view. The sticky layer reaches up to
  // one screen past the story's end, so hide it then; otherwise a long jump (a link
  // to #work, say) would leave the last frame (Thock on the headline) over the page.
  // It is shown again by the first fresh frame.
  const host = o.canvas.parentElement;
  let hidden = host?.style.opacity === "0"; // a stage before this one may have left it hidden
  const io = new IntersectionObserver((es) => {
    visible = es.some((e) => e.isIntersecting);
    if (!visible && host && !hidden) {
      hidden = true;
      host.style.opacity = "0"; // not visibility: the screen overlay sets its own
    }
  });
  io.observe(o.story);

  const heroPos = new THREE.Vector3(), workPos = new THREE.Vector3();
  const heroQ = new THREE.Quaternion(), workQ = new THREE.Quaternion();
  const workFeet = new THREE.Vector3(), workScaleV = new THREE.Vector3();
  const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
  const tmpQ = new THREE.Quaternion();
  const tmpE = new THREE.Euler(0, 0, 0, "YXZ");
  const tmpM = new THREE.Matrix4(), workM = new THREE.Matrix4(), invWork = new THREE.Matrix4();
  const toCam = new THREE.Vector3(0, 0, 1);
  const panel: Box = { x: 0, y: 0, w: 0, h: 0 };
  const slotBox: Box = { x: 0, y: 0, w: 0, h: 0 };
  const quad = [0, 1, 2, 3].map(() => new THREE.Vector3());
  const quadPx = [0, 1, 2, 3].map(() => ({ x: 0, y: 0 }));
  const focus = new THREE.Vector3();
  const spot: Spot = { x: 0, z: 0, s: 1 };
  let smoothIntro = -1, close = -1; // eased values; −1 until the first frame sets them
  const heroLook = { ...HERO_LOOK };
  // what was last written to the DOM, so a still scene writes nothing
  const dom = { clip: "", screen: "", screenOpacity: "", screenShown: false, fade: "" };
  o.overlay.style.visibility = "hidden"; // as `dom` says, whatever a stage before this one left

  /** Where the canvas is on screen (px from the top of the viewport; negative while it travels). */
  let canvasTop = 0;
  /** A landing slot in canvas pixels. While the canvas travels with the page this is constant. */
  function slotInCanvas(name: string) {
    const s = getLayout().slots[name];
    if (!s) return null;
    slotBox.x = s.x - window.scrollX; slotBox.y = s.y - window.scrollY - canvasTop; slotBox.w = s.w; slotBox.h = s.h;
    return slotBox;
  }

  /** A floating prop in its slot: the slot's height is PROP_SPAN world units. `out` 0…1 lifts
      and shrinks it away as the story starts; it bobs at its own pace (from rest at t = 0). */
  function placeProp(obj: THREE.Object3D, name: string, out: number, viewH: number, bobRate: number) {
    const s = slotInCanvas(name);
    if (!s || out >= 1) { obj.visible = false; return; }
    obj.visible = true;
    toWorld(s.x + s.w / 2, s.y + s.h / 2 - out * viewH * 0.18, PROP_Z, obj.position);
    const k = (s.h / ppu(PROP_Z) / PROP_SPAN) * (1 - easeInOut(out));
    obj.scale.setScalar(Math.max(k, 1e-4));
    if (!o.reduced) obj.position.y += Math.sin(clock * bobRate) * 0.06 * PROP_SPAN * k;
  }

  /** The point on the laptop screen the story is about right now, in world space. */
  function screenPoint(state: { chapter: number; step: number }, out: THREE.Vector3) {
    const f = screenFocus(state);
    mac.screenQuad(camera.position, quad);
    const u = f.x / SCREEN_W, v = f.y / SCREEN_H;
    out.copy(quad[0]).lerp(quad[1], u);
    tmpV2.copy(quad[3]).lerp(quad[2], u);
    return out.lerp(tmpV2, v);
  }

  /** The furthest right Thock can stand (laptop space) with his right mitt, waving and turned
      to the viewer, still `margin` px inside the panel, for the workspace turned by `yaw`. */
  const cosP = Math.cos(WORK.pitch), sinP = Math.sin(WORK.pitch);
  function maxSpotX(q: Spot, pr: Box, k: number, yaw: number, margin: number) {
    const limit = toWorld(pr.x + pr.w - margin, 0, 0, tmpV).x;
    const cosY = Math.cos(yaw), tanY = Math.tan(yaw);
    return (limit - workPos.x) / (k * cosY) - tanY * (0.3 * q.s * sinP + (q.z + 0.26 * q.s) * cosP) - 0.38 * q.s;
  }

  /** Wide screens: keep Thock inside the panel when the camera pushes in. Slide him toward the
      laptop, and when there's no room left beside it (a narrow window), step him forward to the
      laptop's front corner, small enough that his helmet stays below the display. */
  function fitSpot(sp: Spot, pr: Box, k: number) {
    const maxX = (q: Spot) => maxSpotX(q, pr, k, WORK.yaw, 22);
    let x = Math.min(sp.x, maxX(sp));
    const clear = 0.95 + 0.21 * sp.s; // beside the laptop without touching it
    if (x < clear) {
      const t = clamp01((clear - x) / (0.3 * sp.s));
      // top of his helmet at or below the display's bottom edge: 0.56·s·cosP − z·sinP ≤ 0.3, z = 0.66 + 0.28·s
      const sLow = (0.3 + 0.66 * sinP) / (0.56 * cosP - 0.28 * sinP);
      const sz = sp.s + (Math.min(sp.s, sLow) - sp.s) * t;
      sp.z += (Math.max(sp.z, frontZ(sz)) - sp.z) * t;
      sp.s = sz;
      x = Math.min(sp.x, maxX(sp));
    }
    sp.x = x;
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const since = (now - last) / 1000;
    const dt = Math.min(0.05, since);
    last = now;
    if (!visible || lost) return;
    govern(since);
    syncTimeline(); // this frame's scroll position, not last frame's
    const L = getLayout();
    const T = getTimeline();
    if (!L.ready || !fitCanvas()) return;
    clock += dt;

    // intro progress, smoothed a touch so wheel steps don't stutter
    const target = T.intro;
    smoothIntro = o.reduced || smoothIntro < 0 ? target : smoothIntro + (target - smoothIntro) * (1 - Math.exp(-dt / 0.06));
    if (Math.abs(target - smoothIntro) < 1e-4) smoothIntro = target;
    const p = smoothIntro;
    const settled = p >= 0.999; // the landing is behind us and Thock is at the laptop

    canvasTop = o.canvas.getBoundingClientRect().top;
    const viewH = window.innerHeight;

    /* --- workspace placement (fit into the panel) --- */
    const pr = panelOnScreen(window.scrollY, panel);
    if (pr) pr.y -= canvasTop;
    let k = 1, yawW = WORK.yaw;
    // Push in on the screen once the chapters begin: scrubbed by the scroll, eased a touch so
    // wheel steps don't show. After a jump straight to a chapter it waits until Thock has
    // landed, because the close-up is wider than the panel and only clipped to it by then.
    let push: number;
    if (o.reduced) push = T.hold > 0.3 || T.chapter > 0 ? 1 : 0;
    else push = !settled ? 0 : T.chapter > 0 ? 1 : smooth(0.25, 0.95, T.hold);
    close = o.reduced || close < 0 ? push : close + (push - close) * (1 - Math.exp(-dt / 0.09));
    if (Math.abs(push - close) < 1e-4) close = push;
    if (pr) {
      const u = ppu(0);
      const pad = L.compact ? 0.05 : 0.07;
      const k0 = Math.min((pr.w * (1 - 2 * pad)) / (fit.w * u), (pr.h * (1 - 2 * pad)) / (fit.h * u));
      let cx: number, cy: number;
      if (L.compact) {
        // phones: from the whole workspace to a close-up of the display, nearly face on
        const k1 = Math.min((pr.w * 0.93) / (fitClose.w * u), (pr.h * 0.92) / (fitClose.h * u));
        k = k0 + (k1 - k0) * close;
        cx = fit.cx + (fitClose.cx - fit.cx) * close;
        cy = fit.cy + (fitClose.cy - fit.cy) * close;
        yawW = WORK.yaw + (COMPACT.yaw - WORK.yaw) * close;
      } else {
        k = k0 * (1 + 0.08 * close);
        cx = fit.cx + (sc2.x - fit.cx) * close * 0.3;
        cy = fit.cy; // stays level with the panel's middle: nudged as well, it hung low under an empty top
      }
      toWorld(pr.x + pr.w / 2, pr.y + pr.h / 2, 0, workPos);
      workPos.x -= cx * k;
      workPos.y -= cy * k;
    }
    // The laptop rises into the panel and keeps settling until the panel pins. On screens taller
    // than the landing composition the panel shows early, so the laptop is never behind it:
    // `seen` is how much of the panel has come up from the bottom of the screen.
    const seen = pr ? clamp01((viewH - (pr.y + canvasTop)) / (pr.h * 0.85)) : 0;
    const macIn = o.reduced ? (p >= 0.5 ? 1 : 0) : Math.max(clamp01((p - 0.28) / 0.68), seen);
    const lidT = o.reduced ? macIn : easeInOut(clamp01((p - 0.5) / 0.42));
    work.visible = macIn > 0.001;
    const grow = o.reduced ? 1 : 0.55 + 0.45 * easeOutBack(macIn);
    work.rotation.set(WORK.pitch, yawW, 0, "YXZ");
    work.scale.setScalar(k * grow);
    work.position.copy(workPos);
    work.position.y -= (1 - easeOutCubic(macIn)) * 1.4 * k;
    mac.setLid(WORK.lid * lidT);
    shadowMat.opacity = 0.42 * macIn;
    work.updateMatrixWorld(true);

    /* --- what Thock does at the laptop --- */
    const state = { chapter: T.screenChapter, step: T.screenStep };
    const key = `${state.chapter}:${state.step}`;
    if (key !== lastStep) {
      lastStep = key;
      if (settled && !o.reduced && state.chapter >= 0) {
        thock.hop();
        thock.point(screenPoint(state, focus));
      }
    }
    const within = T.chapter - Math.floor(T.chapter);
    const glance = o.reduced || T.chapter <= 0 || T.chapter >= 4 ? 0 : smooth(0.8, 0.88, within) * (1 - smooth(0.95, 0.995, within));
    const greet = o.reduced ? 0 : smooth(0.0, 0.25, T.hold) * (1 - smooth(0.55, 0.85, T.hold)) * (settled ? 1 : 0);
    delight = Math.max(0, delight - dt);
    const look = Math.max(glance, greet, smooth(0, 0.3, delight));
    if (Math.max(glance, greet) > 0.6 && !waved) { waved = true; thock.wave(); }
    if (Math.max(glance, greet) < 0.2) waved = false;

    // the spot on the desk, as if the laptop were already in place; turn to the viewer for the glances
    let baseYaw = WORK.thock.yaw;
    if (L.compact) {
      const c = compactSpot(close);
      spot.x = c.x; spot.z = c.z; spot.s = c.s;
      // he is in front of the laptop before the camera has closed in, so he can step in freely
      if (pr) spot.x = Math.min(spot.x, maxSpotX(spot, pr, k, yawW, 8));
      baseYaw += (COMPACT.thock.yaw - WORK.thock.yaw) * close;
    } else {
      const c = thockSpot(close);
      spot.x = c.x; spot.z = c.z; spot.s = c.s;
      if (pr) fitSpot(spot, pr, k);
    }
    workM.compose(workPos, work.quaternion, workScaleV.setScalar(k));
    invWork.copy(workM).invert();
    tmpV.copy(camera.position).applyMatrix4(invWork);
    const yawCam = Math.atan2(tmpV.x - spot.x, tmpV.z - spot.z);
    const yaw = baseYaw + (yawCam - baseYaw) * look * 0.9 + (o.reduced ? 0 : Math.sin(clock * 0.5) * 0.04);
    thockLocalMatrix(spot, yaw, thockLocal);
    tmpM.copy(workM).multiply(thockLocal);
    tmpM.decompose(workFeet, workQ, tmpV);
    const workScale = tmpV.x;
    footShadow.position.set(spot.x, -0.003, spot.z + 0.02);
    footShadow.scale.setScalar(spot.s);

    /* --- landing pose: standing on the headline ---
       In canvas pixels the slot doesn't move while the canvas travels with the page; once the
       canvas has pinned, the same numbers are the point where the letters were at take-off. */
    const slot = L.slots.thock;
    let heroScale = workScale;
    let hx = vw / 2, hyc = vh / 2;
    if (slot) {
      hx = slot.x - window.scrollX + slot.w / 2;
      const feetY = slot.y + slot.h - L.storyTop;
      hyc = feetY - slot.h / 2;
      heroScale = slot.h / ppu(HERO_Z) / THOCK_H;
      toWorld(hx, feetY, HERO_Z, heroPos);
    }
    // turn toward the pointer (or wander a little) on the landing screen
    let hy = HERO_LOOK.yaw, hp = HERO_LOOK.pitch;
    if (!o.reduced) {
      if (pointer.active && slot) {
        const dx = (pointer.x - hx) / vw;
        const dy = (pointer.y - canvasTop - hyc) / viewH;
        hy += THREE.MathUtils.clamp(dx * 1.2, -0.5, 0.5);
        hp += THREE.MathUtils.clamp(dy * 0.25, -0.05, 0.08);
      } else {
        hy += Math.sin(clock * 0.45) * 0.18;
      }
    }
    heroLook.yaw += (hy - heroLook.yaw) * (1 - Math.exp(-dt / 0.3));
    heroLook.pitch += (hp - heroLook.pitch) * (1 - Math.exp(-dt / 0.3));
    heroQ.setFromEuler(tmpE.set(heroLook.pitch, heroLook.yaw, 0, "YXZ"));

    /* --- the jump: landing → workspace, scrubbed by the scroll ---
       He crouches as the page starts to move, leaves the letters at P_TO (where the canvas pins,
       so he doesn't ride them off the top), cartwheels across and lands beside the laptop at
       P_LAND, squashing as he settles by P_END. One formula both ways: at u = 0 he is on the
       letters (or waiting at the take-off point if the scroll has run ahead of the pose). */
    let e: number, u: number;
    if (o.reduced) {
      e = p >= 0.5 ? 1 : 0;
      u = e;
    } else {
      if (p <= 0.03) e = 0;
      else if (p < P_TO) e = (0.08 * (p - 0.03)) / (P_TO - 0.03);
      else if (p < P_LAND) e = 0.08 + (0.86 * (p - P_TO)) / (P_LAND - P_TO);
      else e = Math.min(1, 0.94 + (0.06 * (p - P_LAND)) / (P_END - P_LAND));
      u = clamp01((p - P_TO) / (P_LAND - P_TO));
    }
    if (o.reduced || u <= 0 || !slot) {
      thock.root.position.copy(e >= 1 ? workFeet : heroPos);
    } else {
      const ux = smooth(0, 1, u) * 0.35 + u * 0.65;
      thock.root.position.lerpVectors(heroPos, workFeet, ux);
      thock.root.position.y += (workFeet.y - heroPos.y) * (u - ux); // keep the vertical on the parabola
      thock.root.position.y += 4 * u * (1 - u) * 0.13 * (viewH / ppu(0));
      // never out of the top of the screen (the canvas reaches above it once pinned)
      const sc = THREE.MathUtils.lerp(heroScale, workScale, u);
      const top = (1 - ((40 - canvasTop) / vh) * 2) * halfH(thock.root.position.z) - THOCK_H * sc * 1.08;
      if (thock.root.position.y > top) thock.root.position.y = top;
    }
    thock.root.quaternion.slerpQuaternions(heroQ, workQ, smooth(0, 0.92, u));
    thock.root.scale.setScalar(THREE.MathUtils.lerp(heroScale, workScale, o.reduced ? u : smooth(0, 1, u)));
    thock.flight = o.reduced ? 0 : e;
    jumped = u;
    thock.fidgets = e <= 0 && !o.reduced;
    // cartwheel in the picture plane: the axis toward the camera, in his own space
    thock.spinAxis.copy(toCam).applyQuaternion(tmpQ.copy(thock.root.quaternion).invert());
    footShadowMat.opacity = 0.3 * smooth(0.85, 1, u) * macIn * (1 - smooth(0.4 * TIP, TIP, fall));
    if (firstWave && clock > 0.9 && e <= 0) { firstWave = false; thock.wave(); }

    /* --- knocked off: he tips over the edge of a boot, arms going round, and then there is nothing
       under him any more --- */
    if (fall >= 0) {
      fall += dt;
      const s = thock.root.scale.x, air = Math.max(0, fall - hold);
      const tipped = hold && TIPPED * Math.pow(Math.min(1, fall / hold), 2.6);
      const a = tipped + TURN * air; // how far over he is
      thock.teeter = hold && smooth(0, 0.1, fall) * (1 - smooth(hold, hold + 0.1, fall));
      thock.plunge = smooth(Math.max(0, hold - 0.08), hold + 0.1, fall);
      thock.tumble = over * a;
      // Thock turns about his middle. While a boot still holds, his middle swings over that boot.
      const c = Math.cos(tipped), n = Math.sin(tipped), high = THOCK_MID * s, wide = BOOT * s;
      thock.root.position.x += over * give * (wide * (1 - c) + high * n + 0.42 * air);
      thock.root.position.y += wide * n - high * (1 - c) - 0.5 * GRAVITY * air * air * (viewH / ppu(thock.root.position.z));
      const top = toWorld(0, viewH - canvasTop, thock.root.position.z, tmpV).y; // the bottom of the screen
      if (!gone && thock.root.position.y + THOCK_H * s < top) { gone = true; o.way.follow(); }
      thock.root.visible = !gone;
      // closer to the camera and smaller by as much: the same picture, but in front of the laptop, not through it
      thock.root.position.sub(camera.position).multiplyScalar(0.7).add(camera.position);
      thock.root.scale.multiplyScalar(0.7);
    }

    /* --- eyes --- */
    thock.root.updateMatrixWorld(true);
    if (e < 0.5) {
      if (delight > 0 || fall >= 0) {
        thock.lookAtWorld(camera.position);
      } else if (pointer.active && !o.reduced) {
        toWorld(pointer.x, pointer.y - canvasTop, thock.root.position.z + 4, tmpV);
        thock.lookAtWorld(tmpV);
      } else {
        thock.lookAt2D(o.reduced ? 0.15 : Math.sin(clock * 0.45) * 0.4, 0);
      }
    } else if (look > 0.5 || thock.waving) {
      thock.lookAtWorld(camera.position);
    } else {
      thock.lookAtWorld(screenPoint(state, focus));
    }
    thock.update(dt, clock, o.reduced);
    thock.fadeLegends(camera.position);

    /* --- landing props drift off as the story starts --- */
    const out = o.reduced ? (p >= 0.5 ? 1 : 0) : clamp01(p / 0.4);
    placeProp(clapper, "float-a", out, viewH, 1.05);
    placeProp(cursor, "float-b", out, viewH, 1.3);
    if (clapper.visible) poseClapper(clapper, clock, o.reduced);
    if (cursor.visible) poseCursor(cursor, clock, o.reduced);

    /* --- the HTML screen on the laptop --- */
    const facing = work.visible ? mac.screenQuad(camera.position, quad) : 0;
    const showScreen = work.visible && lidT > 0.96 && facing > 0.2;
    if (showScreen) {
      for (let i = 0; i < 4; i++) {
        tmpV.copy(quad[i]).project(camera);
        quadPx[i].x = ((tmpV.x + 1) / 2) * vw;
        quadPx[i].y = ((1 - tmpV.y) / 2) * vh;
      }
      const m = quadMatrix(SCREEN_W, SCREEN_H, quadPx);
      if (m !== dom.screen) { dom.screen = m; o.overlay.style.transform = m; }
      if (!o.reduced) {
        const op = String(Math.round(smooth(0.9, 1, p) * 1000) / 1000);
        if (op !== dom.screenOpacity) { dom.screenOpacity = op; o.overlay.style.opacity = op; }
      }
    }
    if (showScreen !== dom.screenShown) {
      dom.screenShown = showScreen;
      o.overlay.style.visibility = showScreen ? "visible" : "hidden";
    }

    // once settled, the panel frames the scene
    let ck = "none";
    if (pr && settled) {
      // when he falls off the desk, he falls out of the panel too
      const under = fall > TIP ? 0 : Math.round(vh - pr.y - pr.h);
      ck = `inset(${Math.round(pr.y)}px ${Math.round(vw - pr.x - pr.w)}px ${under}px ${Math.round(pr.x)}px round ${L.panelRadius}px)`;
    }
    if (ck !== dom.clip) {
      dom.clip = ck;
      o.canvas.style.clipPath = ck;
    }

    if (o.reduced) {
      // No jump. Thock fades out with the landing screen while the canvas still travels with
      // it, and the workspace fades in as its panel arrives.
      const fade = String(Math.round((p < 0.5 ? 1 - smooth(0.02, P_TO * 0.9, p) : smooth(0.5, 0.75, p)) * 1000) / 1000);
      if (fade !== dom.fade) {
        dom.fade = fade;
        o.canvas.style.opacity = fade;
        o.overlay.style.opacity = fade;
      }
    }

    renderer.render(scene, camera);
    if (hidden && host) {
      hidden = false;
      host.style.opacity = "";
    }
    if (!readySent) {
      readySent = true;
      o.onReady();
    }
  }
  let readySent = false;

  // Phones reclaim graphics memory from pages in the background. The posters stand in
  // until the browser gives the context back, then the page builds a fresh stage.
  let lost = false;
  o.canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
    o.onFail();
  }, { signal: o.signal });
  o.canvas.addEventListener("webglcontextrestored", () => o.onRestored(), { signal: o.signal });

  // Size the canvas and compile the shaders before the first frame, off the main thread
  // where the browser can (KHR_parallel_shader_compile).
  syncTimeline();
  fitCanvas();
  await Promise.race([
    renderer.compileAsync(scene, camera).catch(() => {}),
    new Promise((done) => setTimeout(done, 4000)), // a driver that never reports back
  ]);
  if (o.signal.aborted) return;
  let raf = requestAnimationFrame(frame);
  o.signal.addEventListener("abort", () => {
    cancelAnimationFrame(raf);
    io.disconnect();
  }, { once: true });
}
