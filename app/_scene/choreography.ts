import type { Layout, Rect } from "./timeline";

/**
 * Story progress → pose. Pure functions, no three.js, so the numbers are easy
 * to read and tune. All angles in radians; world units are the avatar's (the
 * bust is about 0.9 tall, its eyes at y≈0.17, facing +Z towards the camera).
 */

export type V3 = [number, number, number];

export type PanelShape = Rect & {
  /** Width and height of the notch cut from the top-left corner. */
  notchW: number;
  notchH: number;
  radius: number;
  stepRadius: number;
  fillet: number;
  bottomRadius: number;
};

export type CameraPose = {
  /** Point the camera orbits and looks at. */
  target: V3;
  yaw: number;
  pitch: number;
  dist: number;
  fov: number;
  /**
   * World point placed at `anchor`, and the world height that fills
   * `frameFill` of the panel. `anchor` is a fraction of the panel box, so the
   * framing travels with the panel as it morphs.
   */
  frameCenter: V3;
  frameH: number;
  anchor: [number, number];
  frameFill: number;
};

export type Pose = {
  panel: PanelShape;
  camera: CameraPose;
  /** Whole bust turn (the shoulders follow last). */
  shoulderYaw: number;
  /** Head relative to the shoulders. */
  headYaw: number;
  headPitch: number;
  headRoll: number;
  /** Eye gaze for rigged models: yaw (+ toward screen right) and pitch (+ down). */
  eyeYaw: number;
  eyePitch: number;
  /** Laptop rise 0 (below frame) → 1 (on the desk). */
  laptopRise: number;
  /** Screen brightness 0 (off) → 1 (on). */
  screenOn: number;
};

/* Easing helpers ------------------------------------------------------------ */

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
/** Eased progress of `t` through the window [a, b]. */
export const win = (t: number, a: number, b: number) => smoother(clamp01((t - a) / (b - a)));
const lerpV = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const deg = (d: number) => (d * Math.PI) / 180;

/* The settled workspace ------------------------------------------------------ */

/** Laptop placement in world space (see laptop.tsx for its local axes). */
export const laptopRest = {
  /** Hinge centre: in front of him and to his left (screen right), at desk height. */
  position: [0.56, -0.36, 0.42] as V3,
  /**
   * Faces him, then is turned part of the way toward the camera (a stage
   * "cheat"), so the screen reads from the three-quarter view.
   */
  yaw: deg(-71),
  lidAngle: deg(106),
  /** How far below the rest position it starts. */
  drop: 1.05,
};

/** Head direction when he is looking at the screen (total, shoulders + head). */
const LOOK = { yaw: deg(72), pitch: deg(17) };

/* Panels ---------------------------------------------------------------------- */

function heroPanel(layout: Layout): PanelShape {
  const hp = layout.heroPanel;
  if (!hp) {
    const w = layout.vw * 0.5;
    return { x: layout.vw - w - 16, y: layout.vh * 0.3, w, h: layout.vh * 0.68, notchW: 0, notchH: 0, radius: 48, stepRadius: 32, fillet: 16, bottomRadius: 48 };
  }
  return {
    ...hp.box,
    notchW: hp.notchW,
    notchH: hp.notchH,
    radius: hp.radius,
    stepRadius: hp.stepRadius,
    fillet: hp.fillet,
    bottomRadius: hp.radius,
  };
}

function gutter(layout: Layout) {
  return Math.min(24, Math.max(14, layout.vw * 0.014));
}

/** The framed workspace: right of the copy column, or across the top on phones. */
export function workspacePanel(layout: Layout): PanelShape {
  const g = gutter(layout);
  if (layout.compact) {
    const h = Math.round(layout.vh * 0.44);
    return { x: g, y: g, w: layout.vw - 2 * g, h, notchW: 0, notchH: 0, radius: 28, stepRadius: 20, fillet: 12, bottomRadius: 28 };
  }
  const x = Math.round(Math.max(layout.copyRight + layout.vw * 0.03, layout.vw * 0.36));
  const w = layout.vw - x - g;
  // Landscape, like the reference's project frames, centred on the column.
  const h = Math.round(Math.min(layout.vh - 2 * g, w / 1.24));
  const r = Math.min(64, Math.max(32, layout.vw * 0.035));
  return { x, y: Math.round((layout.vh - h) / 2), w, h, notchW: 0, notchH: 0, radius: r, stepRadius: r * 0.7, fillet: 16, bottomRadius: r };
}

function mixPanel(a: PanelShape, b: PanelShape, t: number, notchT: number): PanelShape {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    w: lerp(a.w, b.w, t),
    h: lerp(a.h, b.h, t),
    notchW: lerp(a.notchW, 0, notchT),
    notchH: lerp(a.notchH, 0, notchT),
    radius: lerp(a.radius, b.radius, t),
    stepRadius: lerp(a.stepRadius, b.stepRadius, t),
    fillet: lerp(a.fillet, b.fillet, t),
    bottomRadius: lerp(a.bottomRadius, b.bottomRadius, t),
  };
}

/* Cameras ---------------------------------------------------------------------- */

export const frame = { top: 0.53, bottom: -0.39 };

function heroCamera(panel: PanelShape): CameraPose {
  // Eye-level portrait; the frame from chest to above the hair fills the panel,
  // centred on the raised part beside the name.
  const fx = (panel.notchW + (panel.w - panel.notchW) / 2) / Math.max(1, panel.w);
  return {
    target: [0, 0.17, 0],
    yaw: 0,
    pitch: 0,
    dist: 2.7,
    fov: 24,
    frameCenter: [0, (frame.top + frame.bottom) / 2, 0],
    frameH: frame.top - frame.bottom,
    anchor: [fx, 0.5],
    frameFill: 1,
  };
}

/**
 * Three-quarter view from his right: his profile in the foreground on the
 * left, the screen beyond it on the right. The camera has eased back and a
 * little to one side of where the portrait was taken.
 */
function workspaceCamera(compact: boolean): CameraPose {
  if (compact) {
    // Phones, settled.
    return {
      target: [0.5, -0.06, 0.38],
      yaw: deg(-30),
      pitch: deg(9),
      dist: 3.0,
      fov: 24,
      frameCenter: [0.45, 0.15, 0.36],
      frameH: 1.05,
      anchor: [0.5, 0.5],
      frameFill: 1,
    };
  }
  // Wide screens.
  return {
    target: [0.34, -0.02, 0.3],
    yaw: deg(-45),
    pitch: deg(9),
    dist: 3.0,
    fov: 24,
    frameCenter: [0.36, 0.08, 0.35],
    frameH: 0.98,
    anchor: [0.5, 0.5],
    frameFill: 1,
  };
}

/** Phones during the chapters: close on the screen, so its content is legible. */
function screenCamera(): CameraPose {
  // Phones, chapters.
  return {
    target: [0.6, -0.1, 0.4],
    yaw: deg(-52),
    pitch: deg(8),
    dist: 3.0,
    fov: 24,
    frameCenter: [0.61, -0.13, 0.413],
    frameH: 0.74,
    anchor: [0.5, 0.5],
    frameFill: 1,
  };
}

/** Small per-chapter camera moves once the workspace is settled. */
function chapterCamera(base: CameraPose, chapter: number, compact: boolean): CameraPose {
  // Per chapter: zoom (1 = the settled framing), and a sideways shift in
  // world units toward the part of the screen that chapter is about.
  const looks: Array<{ zoom: number; dx: number }> = compact
    ? [
        { zoom: 1, dx: 0 },
        { zoom: 0.96, dx: 0.02 },
        { zoom: 0.96, dx: 0.02 },
        { zoom: 1.03, dx: 0 },
      ]
    : [
        { zoom: 1, dx: 0 },
        { zoom: 0.97, dx: 0.02 },
        { zoom: 0.97, dx: 0.02 },
        { zoom: 1.04, dx: -0.01 },
      ];
  const i = Math.min(3, Math.floor(chapter));
  const a = looks[i];
  const b = looks[Math.min(3, i + 1)];
  // Hold each chapter's framing, then ease to the next near its end.
  const t = win(chapter - i, 0.86, 1);
  const zoom = lerp(a.zoom, b.zoom, t);
  const dx = lerp(a.dx, b.dx, t);
  return {
    ...base,
    frameH: base.frameH * zoom,
    frameCenter: [base.frameCenter[0] + dx, base.frameCenter[1], base.frameCenter[2] + dx],
    target: [base.target[0] + dx, base.target[1], base.target[2] + dx],
  };
}

function mixCamera(a: CameraPose, b: CameraPose, t: number): CameraPose {
  return {
    target: lerpV(a.target, b.target, t),
    yaw: lerp(a.yaw, b.yaw, t),
    pitch: lerp(a.pitch, b.pitch, t),
    dist: lerp(a.dist, b.dist, t),
    fov: lerp(a.fov, b.fov, t),
    frameCenter: lerpV(a.frameCenter, b.frameCenter, t),
    frameH: lerp(a.frameH, b.frameH, t),
    anchor: [lerp(a.anchor[0], b.anchor[0], t), lerp(a.anchor[1], b.anchor[1], t)],
    frameFill: lerp(a.frameFill, b.frameFill, t),
  };
}

/* The pose ---------------------------------------------------------------------- */

/**
 * The intro, in order: his eyes lead (a quick glance down toward where the
 * laptop will be), the laptop's top edge rises into the frame, the head turns
 * to it, then the shoulders follow while the camera eases back and to the side.
 * The last stretch is still, so the composition can be read.
 */
export function poseAt(
  intro: number,
  hold: number,
  chapter: number,
  screenChapter: number,
  screenStep: number,
  layout: Layout,
  time = 0,
  idle = true,
): Pose {
  const heroP = heroPanel(layout);
  const workP = workspacePanel(layout);

  const panelT = win(intro, 0.04, 0.62);
  const notchT = win(intro, 0.0, 0.34);
  const panel = mixPanel(heroP, workP, panelT, notchT);

  const glance = win(intro, 0.06, 0.24);
  const rise = win(intro, 0.14, 0.66);
  const head = win(intro, 0.22, 0.7);
  const shoulders = win(intro, 0.36, 0.84);
  const cam = win(intro, 0.08, 0.88);
  const screenOn = win(intro, 0.78, 0.94);

  const shoulderShare = deg(30);
  const shoulderYaw = shoulderShare * shoulders;
  // Head yaw relative to the shoulders, so the total ends at LOOK.yaw.
  let totalYaw = lerp(0, deg(9), glance) + (LOOK.yaw - deg(9)) * head;
  let totalPitch = lerp(0, deg(7), glance) + (LOOK.pitch - deg(7)) * head;

  // While working: small reading movements that follow the cursor and panels.
  if (intro >= 1 && screenChapter >= 0) {
    const reading: Array<[number, number]> = [
      [0, 0],
      [deg(-3), deg(1)],
      [deg(2), deg(-1)],
      [deg(-2), deg(2)],
    ];
    const r = reading[Math.max(0, Math.min(3, screenStep))];
    totalYaw += r[0];
    totalPitch += r[1];
  }

  // At the very end he glances back to the visitor, before the work gallery.
  const lookBack = win(chapter, 3.8, 3.98);
  totalYaw = lerp(totalYaw, deg(18), lookBack);
  totalPitch = lerp(totalPitch, deg(3), lookBack);

  // Breathing and a little life, never enough to blur the screen.
  const breath = idle ? Math.sin(time * 1.15) : 0;
  const sway = idle ? Math.sin(time * 0.37) * 0.6 + Math.sin(time * 0.71) * 0.4 : 0;

  const heroCam = heroCamera(heroP);
  let workCam = workspaceCamera(layout.compact);
  if (layout.compact) {
    // Phones: once the chapters start, move in close so the screen is legible.
    workCam = mixCamera(workCam, screenCamera(), win(hold, 0.55, 1));
  }
  workCam = chapterCamera(workCam, Math.max(0, chapter), layout.compact);
  const mixed = mixCamera(heroCam, workCam, cam);
  // Resolve the anchor against the panel as it is right now.
  const camera: CameraPose = {
    ...mixed,
    anchor: [panel.x + panel.w * mixed.anchor[0], panel.y + panel.h * mixed.anchor[1]],
  };

  return {
    panel,
    camera,
    shoulderYaw: shoulderYaw + deg(0.4) * sway,
    headYaw: totalYaw - shoulderYaw + deg(0.6) * sway,
    headPitch: totalPitch + deg(0.35) * breath,
    headRoll: deg(1.5) * head + deg(0.3) * sway,
    eyeYaw: lerp(0, deg(18), win(intro, 0.04, 0.16)) * (1 - head * 0.6),
    eyePitch: lerp(0, deg(14), win(intro, 0.04, 0.16)) * (1 - head * 0.5),
    laptopRise: rise,
    screenOn,
  };
}

/* Panel outline --------------------------------------------------------------- */

/**
 * SVG path for the panel: a rounded rectangle with an optional notch cut from
 * its top-left corner (the hero's stepped shape). Radii shrink to fit as the
 * notch closes, so the morph never folds over itself.
 */
export function panelPath(p: PanelShape): string {
  const { x, y, w, h } = p;
  const right = x + w;
  const bottom = y + h;
  const nW = Math.max(0, Math.min(p.notchW, w - 1));
  const nH = Math.max(0, Math.min(p.notchH, h - 1));
  const rb = Math.min(p.bottomRadius, w / 2, h / 2);
  const f = (n: number) => n.toFixed(2);

  if (nW < 1 || nH < 1) {
    const r = Math.min(p.radius, w / 2, h / 2);
    return [
      `M${f(x + r)} ${f(y)}`,
      `H${f(right - r)}`,
      `A${f(r)} ${f(r)} 0 0 1 ${f(right)} ${f(y + r)}`,
      `V${f(bottom - rb)}`,
      `A${f(rb)} ${f(rb)} 0 0 1 ${f(right - rb)} ${f(bottom)}`,
      `H${f(x + rb)}`,
      `A${f(rb)} ${f(rb)} 0 0 1 ${f(x)} ${f(bottom - rb)}`,
      `V${f(y + r)}`,
      `A${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)}`,
      "Z",
    ].join(" ");
  }

  const ux = x + nW; // left edge of the raised part
  const ly = y + nH; // top edge of the lower step
  const rTop = Math.min(p.radius, (right - ux) / 2, nH / 2 + p.radius / 2, h / 2);
  const rUL = Math.min(p.radius, (right - ux) / 2, nH);
  const rStep = Math.min(p.stepRadius, nW / 2, (bottom - ly) / 2);
  const fil = Math.min(p.fillet, nW - rStep, nH - rUL);
  return [
    `M${f(ux + rUL)} ${f(y)}`,
    `H${f(right - rTop)}`,
    `A${f(rTop)} ${f(rTop)} 0 0 1 ${f(right)} ${f(y + rTop)}`,
    `V${f(bottom - rb)}`,
    `A${f(rb)} ${f(rb)} 0 0 1 ${f(right - rb)} ${f(bottom)}`,
    `H${f(x + rb)}`,
    `A${f(rb)} ${f(rb)} 0 0 1 ${f(x)} ${f(bottom - rb)}`,
    `V${f(ly + rStep)}`,
    `A${f(rStep)} ${f(rStep)} 0 0 1 ${f(x + rStep)} ${f(ly)}`,
    `H${f(ux - Math.max(0, fil))}`,
    fil > 0 ? `A${f(fil)} ${f(fil)} 0 0 0 ${f(ux)} ${f(ly - fil)}` : "",
    `V${f(y + rUL)}`,
    `A${f(rUL)} ${f(rUL)} 0 0 1 ${f(ux + rUL)} ${f(y)}`,
    "Z",
  ].join(" ");
}
