import * as THREE from "three";
import { displayFont } from "./fonts";
import { tokens } from "../generated/tokens";

/* Thock: the little ink-blue creature from the keyboard portfolio, wearing the
   keyboard's missing Esc keycap as a helmet. Same parts, proportions and
   colours as there (his own units: soles at 0, helmet top at about 0.53),
   with smoother geometry and toy-like finishes for the larger size here.
   Nothing is keyframed: each frame the pose is computed from what the stage
   asks for (stand, jump, hop, wave, point, look), with squash and stretch on a
   spring so landings overshoot and settle. */

/** Soles to the top of the helmet, standing still. */
export const THOCK_H = 0.535;
/** Mitt to mitt, standing still. */
export const THOCK_W = 0.63;
/** The middle of the body, where he spins about. */
export const THOCK_MID = 0.26;

/** His colours (design/tokens.json → color.thock): body, signal (helmet, mitts, boots), mouth, lip, pupil. */
export const THOCK_PAL = tokens.color.thock;

const TAU = Math.PI * 2;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const damp = (cur: number, to: number, rate: number, dt: number) => cur + (to - cur) * (1 - Math.exp(-rate * dt));
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/* ------------------------------------------------------------------ helmet */

/** Points around a rounded rectangle at height y (as the keyboard builds its keycaps). */
function ringPts(hx: number, hz: number, r: number, y: number, seg: number, out: number[]) {
  const cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (let c = 0; c < 4; c++) {
    const cx = cs[c][0] * (hx - r), cz = cs[c][1] * (hz - r);
    for (let s = 0; s <= seg; s++) {
      const a = (c + s / seg) * Math.PI / 2;
      out.push(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r);
    }
  }
}

/** The Esc keycap: a rounded rectangle tapering from a wide base to a soft-edged flat top.
    Same profile as the keyboard's caps (hx, hz: half extents of the top; origin: base centre),
    with the wall and the top edge sampled finely enough to stay smooth up close. */
export function capGeometry(hx: number, hz: number, h: number, s: number, seg = 12) {
  const TAPER = 0.21; // (top gap − base gap) / 2 on the keyboard
  const P0 = [TAPER * s, 0, 0.2 * s];
  const P1 = [0.06 * s, h - 0.17 * s, 0.16 * s];
  const C = [0, h, 0.13 * s];
  const P2 = [-0.07 * s, h, 0.09 * s];
  const prof: number[][] = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    prof.push(P0.map((v, k) => v + (P1[k] - v) * t));
  }
  for (let i = 1; i <= 12; i++) {
    const t = i / 12, u = 1 - t;
    prof.push(P1.map((v, k) => u * u * v + 2 * u * t * C[k] + t * t * P2[k]));
  }
  const pos: number[] = [];
  for (const [off, y, r] of prof) {
    const rr = Math.min(r, hx + off - 0.001, hz + off - 0.001);
    ringPts(hx + off, hz + off, rr, y, seg, pos);
  }
  pos.push(0, h, 0);
  const N = 4 * (seg + 1), R = prof.length;
  const idx: number[] = [];
  for (let j = 0; j < R - 1; j++) {
    for (let i = 0; i < N; i++) {
      const a = j * N + i, b = j * N + ((i + 1) % N), c = (j + 1) * N + i, d = (j + 1) * N + ((i + 1) % N);
      idx.push(a, c, b, b, c, d);
    }
  }
  const ci = R * N, L = (R - 1) * N;
  for (let i = 0; i < N; i++) idx.push(ci, L + ((i + 1) % N), L + i);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** The ESC legend, white on the red cap. The word is set `wide` across (a share of the texture's
    width) and its height follows, so it keeps its margins whatever the font and can't run off the
    key. Redrawn once the page's font has loaded. */
function legendTexture(text: string, w: number, h: number, wide: number, weight = 800) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const draw = () => {
    const g = c.getContext("2d");
    if (!g) return;
    const type = (px: number) => {
      g.font = `${weight} ${px}px ${displayFont()}`;
      if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px * 0.032}px`;
    };
    g.clearRect(0, 0, w, h);
    g.fillStyle = "rgba(255,255,255,0.95)";
    g.textAlign = "center";
    g.textBaseline = "middle";
    type(100);
    type((100 * wide * w) / g.measureText(text).width);
    g.fillText(text, w / 2, h * 0.54);
    tex.needsUpdate = true;
  };
  draw();
  if (typeof document !== "undefined" && document.fonts) {
    document.fonts.load(`${weight} 64px ${displayFont()}`).then(draw, () => {});
  }
  return tex;
}

/** His open smile from the portrait stills: a pink D with a darker rim, drawn once. */
function smileTexture() {
  const w = 512, h = 256;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  if (g) {
    const L = 34, R = w - 34, top = 30, bot = h - 26, lift = 16;
    g.beginPath();
    g.moveTo(L + 18, top);
    g.quadraticCurveTo(w / 2, top + lift, R - 18, top); // the top edge dips a touch: a smile
    g.quadraticCurveTo(R, top - 2, R - 2, top + 22);
    g.bezierCurveTo(R - 30, bot + 6, L + 30, bot + 6, L + 2, top + 22);
    g.quadraticCurveTo(L, top - 2, L + 18, top);
    g.closePath();
    g.fillStyle = THOCK_PAL.mouth;
    g.fill();
    g.lineWidth = 15;
    g.lineJoin = "round";
    g.strokeStyle = THOCK_PAL.lip;
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* ------------------------------------------------------------------ materials */

export type ThockMaterials = {
  body: THREE.MeshPhysicalMaterial;
  red: THREE.MeshPhysicalMaterial;
  eye: THREE.MeshPhysicalMaterial;
  pupil: THREE.MeshPhysicalMaterial;
  glint: THREE.MeshBasicMaterial;
  mouth: THREE.MeshPhysicalMaterial;
  smile: THREE.MeshPhysicalMaterial;
};

/** His finishes. Pass the scene's environment so his own (lower) reflection levels apply:
    the studio light is set up for the pale props, and at full strength it washes his
    red out to salmon. */
export function thockMaterials(env: THREE.Texture | null = null): ThockMaterials {
  const m: ThockMaterials = {
    // soft vinyl
    body: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(THOCK_PAL.body), roughness: 0.48, clearcoat: 0.4, clearcoatRoughness: 0.3,
      sheen: 0.3, sheenRoughness: 0.5, sheenColor: new THREE.Color("#7f93d6"),
    }),
    // keycap plastic
    red: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(THOCK_PAL.signal), roughness: 0.5, specularIntensity: 0.5, side: THREE.DoubleSide,
    }),
    eye: new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08,
      emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.12,
    }),
    pupil: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(THOCK_PAL.pupil), roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.04,
    }),
    glint: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    mouth: new THREE.MeshPhysicalMaterial({ color: new THREE.Color(THOCK_PAL.mouth), roughness: 0.4, clearcoat: 0.6 }),
    smile: (() => {
      const map = smileTexture();
      return new THREE.MeshPhysicalMaterial({
        map, emissiveMap: map, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.32,
        transparent: true, depthWrite: false, roughness: 0.35, clearcoat: 0.6,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      });
    })(),
  };
  if (env) {
    const levels: Array<[THREE.MeshPhysicalMaterial, number]> = [
      [m.body, 0.3], [m.red, 0.36], [m.eye, 0.55], [m.pupil, 0.6], [m.mouth, 0.4], [m.smile, 0.4],
    ];
    for (const [mat, k] of levels) { mat.envMap = env; mat.envMapIntensity = k; }
  }
  return m;
}

/* ------------------------------------------------------------------ Thock */

type Eye = { g: THREE.Group; w: THREE.Mesh; p: THREE.Group };
type Fidget = "wave" | "peek" | "cheer" | null;

const EYE_R = 0.063;          // the white
const EYE_DEPTH = 0.5;        // how flat the white is
const PUPIL_R = 0.031;
const LOOK = 0.024;           // how far a pupil travels from the middle
/** The top legend takes over from the front print while the helmet's top comes into view, by how
    much it faces the camera (0 edge on, 1 face on): under 0.07 on the headline, 0.23 at the laptop. */
const LEGEND_SWAP = [0.1, 0.18] as const;

export class Thock {
  /** Place, turn and scale this. Origin: between the soles; he faces +Z. */
  readonly root = new THREE.Group();
  readonly materials: ThockMaterials;

  /** 0…1 progress through a jump the stage is driving (0 and 1: standing). */
  flight = 0;
  /** Which way the jump spins him: +1 clockwise on screen, −1 the other way. */
  spinDir = 1;
  /** The axis (in his own space) he cartwheels about during a jump. */
  readonly spinAxis = new THREE.Vector3(0, 0, 1);
  /** Waves and glances on his own when standing about. */
  fidgets = false;
  /** 0…1: he doesn't get it. The smile goes and his mouth makes a small "o" (the demo film). */
  puzzled = 0;

  private lift = new THREE.Group();   // hops
  private pivot = new THREE.Group();  // squash and lean, from the feet
  private spin = new THREE.Group();   // flips, about the middle
  private rig = new THREE.Group();
  private helmet: THREE.Mesh;
  private eyes: Eye[] = [];
  private mouth: THREE.Mesh;          // a round "o" for surprise
  private smile: THREE.Mesh;          // the open smile from his portrait stills, a decal on the body
  private smileBase: Float32Array;
  private smileScale = new THREE.Vector2(-1, -1);
  private topLegend: THREE.Mesh;
  private frontLegend: THREE.Mesh;
  private handL: THREE.Mesh;
  private handR: THREE.Mesh;
  private footL: THREE.Mesh;
  private footR: THREE.Mesh;

  private squash = 0;
  private squashV = 0;
  private lean = 0;
  private blinkT = 1.6;
  private blink = 0;
  private fidget: Fidget = null;
  private fidgetAge = 0;
  private fidgetT = 1.1;              // the first wave comes soon after he appears
  private hopT = -1;
  private pointTarget: THREE.Vector3 | null = null;
  private pointT = 0;
  private hl = new THREE.Vector3(-0.26, 0.2, 0.02);
  private hr = new THREE.Vector3(0.26, 0.2, 0.02);
  private look = new THREE.Vector2();   // wanted pupil offset, −1…1
  private expr = { open: 1, pupil: 1, mouth: 0, smile: 1, lookX: 0, lookY: 0 };
  private tmp = new THREE.Vector3();
  private tmpQ = new THREE.Quaternion();

  constructor(env: THREE.Texture | null = null, materials = thockMaterials(env)) {
    this.materials = materials;
    const m = materials;
    this.root.add(this.lift);
    this.lift.add(this.pivot);
    this.spin.position.y = THOCK_MID;
    this.pivot.add(this.spin);
    this.rig.position.y = -THOCK_MID;
    this.spin.add(this.rig);

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 96, 64), m.body);
    body.scale.set(1, 1.1, 1);
    body.position.y = 0.24;
    this.rig.add(body);

    // the keyboard's missing Esc keycap, worn pushed back a little
    this.helmet = new THREE.Mesh(capGeometry(0.135, 0.135, 0.17, 0.3), m.red);
    this.helmet.position.set(0, 0.36, -0.012);
    this.helmet.rotation.x = -0.1;
    this.rig.add(this.helmet);
    // its legend: as on a real key, about half as wide as the top it is printed on
    const top = (this.topLegend = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.22).rotateX(-Math.PI / 2),
      new THREE.MeshPhysicalMaterial({
        map: legendTexture("ESC", 512, 512, 0.6), transparent: true, depthWrite: false, roughness: 0.5,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      }),
    ));
    top.position.y = 0.1712;
    this.helmet.add(top);
    // the same legend printed on the front edge, so it reads face on too
    const wallAngle = Math.atan(0.045 / 0.119);
    const front = (this.frontLegend = new THREE.Mesh(
      new THREE.PlaneGeometry(0.15, 0.075),
      new THREE.MeshPhysicalMaterial({
        map: legendTexture("ESC", 512, 256, 0.6), transparent: true, depthWrite: false, roughness: 0.5,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      }),
    ));
    const fy = 0.068;
    front.position.set(0, fy, 0.135 + (0.063 - fy * 0.378) + 0.0015);
    front.rotation.x = -wallAngle;
    this.helmet.add(front);

    // eyes: flat white ovals with dark pupils that slide to look about
    const whiteGeo = new THREE.SphereGeometry(EYE_R, 48, 32);
    const pupilGeo = new THREE.SphereGeometry(PUPIL_R, 32, 20);
    const glintGeo = new THREE.SphereGeometry(1, 16, 10);
    for (const sx of [-1, 1]) {
      const g = new THREE.Group();
      g.position.set(sx * 0.083, 0.262, 0.166);
      const w = new THREE.Mesh(whiteGeo, m.eye);
      w.scale.set(1, 1.14, EYE_DEPTH);
      const p = new THREE.Group();
      const pm = new THREE.Mesh(pupilGeo, m.pupil);
      pm.scale.set(1, 1, 0.45);
      // two catchlights, as in his portrait stills: a big one up and to the left, a small one below right
      const g1 = new THREE.Mesh(glintGeo, m.glint);
      g1.position.set(-0.0085, 0.0105, 0.0125);
      g1.scale.set(0.0082, 0.0082, 0.004);
      const g2 = new THREE.Mesh(glintGeo, m.glint);
      g2.position.set(0.0105, -0.0095, 0.0115);
      g2.scale.set(0.0042, 0.0042, 0.002);
      p.add(pm, g1, g2);
      g.add(w, p);
      this.rig.add(g);
      this.eyes.push({ g, w, p });
    }
    this.mouth = new THREE.Mesh(new THREE.SphereGeometry(0.03, 32, 20), m.mouth);
    this.mouth.position.set(0, 0.172, 0.188);
    this.rig.add(this.mouth);
    // the smile: a curved decal laid on the body, its top edge just under the eyes
    const sg = new THREE.PlaneGeometry(0.112, 0.056, 28, 14).translate(0, -0.028, 0);
    this.smileBase = Float32Array.from(sg.attributes.position.array as ArrayLike<number>);
    this.smile = new THREE.Mesh(sg, m.smile);
    this.smile.renderOrder = 1;
    this.rig.add(this.smile);
    this.shapeSmile(1, 1);

    // floating mitts and boots
    const handGeo = new THREE.SphereGeometry(0.054, 40, 28);
    this.handL = new THREE.Mesh(handGeo, m.red);
    this.handR = new THREE.Mesh(handGeo, m.red);
    this.rig.add(this.handL, this.handR);
    const footGeo = new THREE.SphereGeometry(0.07, 40, 28);
    this.footL = new THREE.Mesh(footGeo, m.red);
    this.footR = new THREE.Mesh(footGeo, m.red);
    for (const f of [this.footL, this.footR]) f.scale.set(1, 0.62, 1.42);
    this.lift.add(this.footL, this.footR);
  }

  /** Lay the smile on the body at a given width and height scale (anchored at its top edge). */
  private shapeSmile(sx: number, sy: number) {
    if (Math.abs(sx - this.smileScale.x) < 0.002 && Math.abs(sy - this.smileScale.y) < 0.002) return;
    this.smileScale.set(sx, sy);
    const pos = this.smile.geometry.attributes.position as THREE.BufferAttribute;
    const b = this.smileBase, top = 0.199;
    for (let i = 0; i < pos.count; i++) {
      const x = b[i * 3] * sx, y = top + b[i * 3 + 1] * sy;
      const dy = (y - 0.24) / 0.22, dx = x / 0.2;
      const z = 0.2 * Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)) + 0.0025;
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    this.smile.geometry.computeVertexNormals();
  }

  /** The cap is printed on top and on its front edge, so it reads from above and face on. Only the
      print that faces the camera shows, never both at once. */
  fadeLegends(cameraWorld: THREE.Vector3) {
    this.helmet.updateWorldMatrix(true, false);
    const up = this.tmp.set(0, 1, 0).transformDirection(this.helmet.matrixWorld);
    const to = new THREE.Vector3().setFromMatrixPosition(this.helmet.matrixWorld);
    to.subVectors(cameraWorld, to).normalize();
    const above = smooth(LEGEND_SWAP[0], LEGEND_SWAP[1], up.dot(to));
    (this.topLegend.material as THREE.MeshPhysicalMaterial).opacity = above;
    (this.frontLegend.material as THREE.MeshPhysicalMaterial).opacity = 1 - above;
  }

  /* ---------------------------------------------------------------- asks */

  /** Point his pupils at a point in world space (call after the root has been placed). */
  lookAtWorld(p: THREE.Vector3) {
    this.rig.updateWorldMatrix(true, false);
    const local = this.rig.worldToLocal(this.tmp.copy(p));
    const dx = local.x, dy = local.y - 0.262, dz = Math.max(local.z - 0.166, 0.04);
    const yaw = Math.atan2(dx, dz), pitch = Math.atan2(dy, Math.hypot(dx, dz));
    this.look.set(clamp(yaw / 0.55, -1, 1), clamp(pitch / 0.45, -1, 1));
  }

  /** Pupils straight at a direction: −1…1 each way. */
  lookAt2D(x: number, y: number) {
    this.look.set(clamp(x, -1, 1), clamp(y, -1, 1));
  }

  wave() {
    if (this.fidget !== "wave") { this.fidget = "wave"; this.fidgetAge = 0; }
  }

  cheer() {
    this.fidget = "cheer"; this.fidgetAge = 0;
  }

  /** A small hop on the spot. */
  hop() {
    this.hopT = 0;
  }

  /** Reach a mitt toward a point in world space for a moment (null: put it down). */
  point(p: THREE.Vector3 | null, hold = 1.6) {
    if (!p) { this.pointTarget = null; return; }
    this.rig.updateWorldMatrix(true, false);
    this.pointTarget = this.rig.worldToLocal(p.clone());
    this.pointT = hold;
  }

  /** The middle of the helmet's top, in world space: something can stand on it. */
  crown(out: THREE.Vector3) {
    this.helmet.updateWorldMatrix(true, false);
    return out.set(0, 0.1712, 0).applyMatrix4(this.helmet.matrixWorld);
  }

  /** An impulse on the squash spring (landings, take-offs). */
  kick(v: number) {
    this.squashV += v;
  }

  get waving() {
    return this.fidget === "wave";
  }

  /* ---------------------------------------------------------------- pose */

  update(dt: number, t: number, reduced = false) {
    const E = this.expr;
    let open = 1, mouth = 0, smile = 1, lookX = this.look.x, lookY = this.look.y;
    const pupil = 1, roll = 0;
    let squashT = 0, lean = 0, flip = 0, lift = 0;
    let fl = 0, fr = 0, flY = 0, frY = 0;
    let hlx = -0.26, hly = 0.2, hlz = 0.02, hrx = 0.26, hry = 0.2, hrz = 0.02;
    const e = this.flight;

    if (e > 0.0005 && e < 0.9995) {
      // a jump, scrubbed by the scroll: crouch, spring up, cartwheel, reach down, land
      this.fidget = null; this.hopT = -1; this.pointTarget = null;
      const crouch = smooth(0, 0.07, e) * (1 - smooth(0.07, 0.14, e));
      const up = smooth(0.08, 0.16, e) * (1 - smooth(0.24, 0.34, e));
      const tuck = smooth(0.24, 0.34, e) * (1 - smooth(0.64, 0.74, e));
      const fall = smooth(0.66, 0.76, e) * (1 - smooth(0.93, 0.985, e));
      const land = smooth(0.92, 0.975, e) * (1 - smooth(0.975, 1, e));
      squashT = -0.32 * crouch + 0.22 * up - 0.12 * tuck + 0.1 * fall - 0.4 * land;
      open = 1 - 0.25 * crouch + 0.2 * up + 0.22 * fall - 0.3 * land;
      mouth = 0.3 * up + 0.45 * fall + 0.25 * tuck;
      smile = 1 - 0.35 * crouch - Math.min(1, (up + tuck + fall) * 1.6) * (1 - land) + 0.1 * land;
      lookY = lookY * (1 - fall) - 0.75 * fall;
      lookX = lookX * (1 - Math.max(up, tuck, fall));
      hly = hry = 0.2 - 0.08 * crouch + 0.22 * up + 0.04 * tuck + 0.16 * fall - 0.1 * land;
      hlx = -0.26 + 0.06 * up + 0.08 * tuck - 0.07 * land;
      hrx = -hlx;
      hlz = hrz = 0.02 + 0.1 * tuck;
      const f = Math.sin(t * 22) * 0.04 * fall;
      hly += f; hry -= f;
      flY = frY = 0.03 * (up + fall) + 0.05 * tuck;
      fl = fr = -0.02 * tuck;
      flip = this.spinDir * TAU * smooth(0.24, 0.72, e);
    } else {
      // standing about: breathe, blink, and now and then wave or glance up
      if (!reduced) squashT = Math.sin(t * 2.6) * 0.022;
      smile = 1 - this.puzzled;
      mouth = 0.16 * this.puzzled;
      if (this.fidget) {
        this.fidgetAge += dt;
        if (this.fidget === "wave") {
          const a = smooth(0, 0.18, this.fidgetAge) * (1 - smooth(1.45, 1.7, this.fidgetAge));
          hrx = 0.26 + 0.05 * a;
          hry = 0.2 + a * (0.23 + Math.sin(this.fidgetAge * 15) * 0.035);
          hrz = 0.02 + 0.03 * a;
          smile = 1 + 0.38 * a; open = 1 - 0.12 * a;
          if (this.fidgetAge > 1.7) this.fidget = null;
        } else if (this.fidget === "cheer") {
          const a = smooth(0, 0.12, this.fidgetAge) * (1 - smooth(0.8, 1, this.fidgetAge));
          hly = hry = 0.2 + a * (0.24 + Math.sin(t * 18) * 0.03);
          open = 1 - 0.6 * a; smile = 1 + 0.55 * a; squashT += Math.sin(t * 18) * 0.06 * a;
          if (this.fidgetAge > 1) this.fidget = null;
        } else {
          const a = smooth(0, 0.2, this.fidgetAge) * (1 - smooth(0.9, 1.15, this.fidgetAge));
          lookY = lookY * (1 - a) + 0.75 * a; lookX *= 1 - a;
          if (this.fidgetAge > 1.15) this.fidget = null;
        }
      } else if (this.fidgets && !reduced) {
        this.fidgetT -= dt;
        if (this.fidgetT <= 0) {
          this.fidget = Math.random() < 0.6 ? "wave" : "peek";
          this.fidgetAge = 0;
          this.fidgetT = rand(6, 10);
        }
      }

      // a hop on the spot: crouch, up, land with a kick
      if (this.hopT >= 0 && !reduced) {
        this.hopT += dt;
        const h = this.hopT;
        const air = clamp((h - 0.09) / 0.32, 0, 1);
        const crouch = h < 0.09 ? smooth(0, 0.07, h) : 0;
        squashT += -0.22 * crouch + (air > 0 && air < 1 ? 0.12 : 0);
        lift = Math.sin(Math.PI * air) * 0.07;
        if (air > 0 && air < 1) { hly += 0.07; hry += 0.07; open = 1.1; }
        if (h > 0.41 && h - dt <= 0.41) this.kick(-5);
        if (h > 0.7) this.hopT = -1;
      }

      // a mitt reaching toward something
      if (this.pointTarget && !reduced) {
        this.pointT -= dt;
        const a = smooth(0, 0.25, 1.6 - this.pointT) * smooth(0, 0.3, this.pointT);
        const side = this.pointTarget.x < 0 ? -1 : 1;
        const sh = this.tmp.set(side * 0.2, 0.3, 0.04);
        const dir = this.pointTarget.clone().sub(sh).normalize();
        const reach = 0.16;
        const px = sh.x + dir.x * reach, py = sh.y + dir.y * reach + 0.02, pz = sh.z + dir.z * reach;
        if (side < 0) { hlx += (px - hlx) * a; hly += (py - hly) * a; hlz += (pz - hlz) * a; }
        else { hrx += (px - hrx) * a; hry += (py - hry) * a; hrz += (pz - hrz) * a; }
        lean += 0.06 * a;
        if (this.pointT <= 0) this.pointTarget = null;
      }
    }

    // squash and stretch on a spring
    this.squashV += ((squashT - this.squash) * 240 - this.squashV * 16) * dt;
    this.squash = clamp(this.squash + this.squashV * dt, -0.72, 0.55);
    if (reduced) { this.squash = squashT; this.squashV = 0; }
    const s = this.squash;
    this.pivot.scale.set(1 - s * 0.45, 1 + s, 1 - s * 0.45);
    this.lean = reduced ? lean : damp(this.lean, lean, 12, dt);
    this.pivot.rotation.set(this.lean, 0, roll);
    this.lift.position.y = lift;
    this.tmpQ.setFromAxisAngle(this.spinAxis, -flip);
    this.spin.quaternion.copy(this.tmpQ);

    this.footL.position.set(-0.095, 0.043 + flY, 0.03 + fl);
    this.footR.position.set(0.095, 0.043 + frY, 0.03 + fr);
    const hk = reduced ? 1 : 1 - Math.exp(-18 * dt);
    const hl = this.hl, hr = this.hr;
    hl.x += (hlx - hl.x) * hk; hl.y += (hly - hl.y) * hk; hl.z += (hlz - hl.z) * hk;
    hr.x += (hrx - hr.x) * hk; hr.y += (hry - hr.y) * hk; hr.z += (hrz - hr.z) * hk;
    this.handL.position.copy(hl);
    this.handR.position.copy(hr);

    // face: eyes widen and narrow, pupils slide, the mouth opens for surprise and joy
    const ek = reduced ? 1 : 1 - Math.exp(-16 * dt);
    E.open += (open - E.open) * ek;
    E.pupil += (pupil - E.pupil) * ek;
    E.mouth += (mouth - E.mouth) * ek;
    E.smile += (smile - E.smile) * ek;
    E.lookX += (lookX - E.lookX) * ek;
    E.lookY += (lookY - E.lookY) * ek;
    let lid = 1;
    if (!reduced) {
      this.blinkT -= dt;
      if (this.blinkT <= 0) { this.blink = 0.13; this.blinkT = rand(1.8, 4.6); }
      if (this.blink > 0) {
        this.blink -= dt;
        lid = 1 - Math.sin(Math.PI * clamp(1 - this.blink / 0.13, 0, 1));
      }
    }
    const o = Math.max(0.07, E.open * lid);
    for (const eye of this.eyes) {
      eye.g.scale.set(1, o, 1);
      const px = E.lookX * LOOK, py = E.lookY * LOOK;
      // the pupil rides on the front of the white
      const rx = px / EYE_R, ry = py / (EYE_R * 1.14);
      const zs = EYE_R * EYE_DEPTH * Math.sqrt(Math.max(0, 1 - rx * rx - ry * ry));
      eye.p.position.set(px, py, zs - 0.004);
      eye.p.scale.setScalar(E.pupil);
    }
    this.mouth.visible = E.mouth > 0.06;
    this.mouth.scale.set(1.15 + E.mouth * 0.3, 0.3 + E.mouth * 1.25, 0.5);
    const sm = Math.max(0, E.smile);
    this.smile.visible = sm > 0.05;
    if (this.smile.visible) this.shapeSmile(0.75 + 0.25 * Math.min(sm, 1.5), Math.min(1.5, sm));
  }
}
