import * as THREE from "three";
import { tokens } from "../generated/tokens";

/* Small toy-like props: the lime cursor and the clapperboard that float on the
   landing screen (software and video), and the objects that sit on the cards.

   One look for all of them: chunky slabs with a coloured face and an ink rim,
   like a sticker cut from thick plastic. The rim is the bevel of the extrusion,
   so the outline holds from every angle.

   The floating props are never spun right round: seen edge on, a flat arrow is
   a sliver. They sway, bob and do one small thing each (the cursor clicks, the
   clapperboard claps), always facing the visitor. */

const C = tokens.color.page;
export const LIME = new THREE.Color(C.lime);
const INK = C.ink;
const WHITE = "#fbfbf8";

export function plastic(color: THREE.ColorRepresentation, rough = 0.4, coat = 0.35) {
  return new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color), roughness: rough, clearcoat: coat, clearcoatRoughness: 0.25 });
}

/* ------------------------------------------------------------------ shapes */

type P2 = readonly [number, number];

/** A closed polygon with rounded corners (radius r, or one radius per corner). */
function roundedPoly(pts: ReadonlyArray<P2>, r: number | ReadonlyArray<number>) {
  const n = pts.length;
  const shape = new THREE.Shape();
  const cut = (i: number) => {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ua = [(a[0] - p[0]) / la, (a[1] - p[1]) / la], ub = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb];
    const half = Math.acos(Math.max(-1, Math.min(1, ua[0] * ub[0] + ua[1] * ub[1]))) / 2;
    const rad = typeof r === "number" ? r : r[i];
    const d = Math.min(rad / Math.tan(half), la * 0.45, lb * 0.45);
    return { p, inn: [p[0] + ua[0] * d, p[1] + ua[1] * d], out: [p[0] + ub[0] * d, p[1] + ub[1] * d] };
  };
  const first = cut(0);
  shape.moveTo(first.out[0], first.out[1]);
  for (let k = 1; k <= n; k++) {
    const c = cut(k % n);
    shape.lineTo(c.inn[0], c.inn[1]);
    shape.quadraticCurveTo(c.p[0], c.p[1], c.out[0], c.out[1]);
  }
  shape.closePath();
  return shape;
}

function roundedRect(w: number, h: number, r: number) {
  const x = w / 2, y = h / 2;
  return roundedPoly([[-x, -y], [x, -y], [x, y], [-x, y]], r);
}

/** A slab cut from a shape: `face` on the two flat sides, `side` on the rounded rim.
    Centred on z. The rim is `rim` wide, so the silhouette is the shape grown by that much. */
export function slab(shape: THREE.Shape, depth: number, rim: number, face: THREE.Material, side: THREE.Material) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(depth - 2 * rim, 0.001), bevelEnabled: true, bevelThickness: rim, bevelSize: rim, bevelSegments: 8, curveSegments: 14,
  });
  g.translate(0, 0, -Math.max(depth - 2 * rim, 0.001) / 2);
  return new THREE.Mesh(g, [face, side]); // ExtrudeGeometry groups: 0 = the flat faces, 1 = the walls and bevels
}

/* ------------------------------------------------------------------ the floating props */

/** World units that a floating prop's slot spans top to bottom: a prop 2 across fills 87% of
    its slot. The stage scales by this and the posters frame it, so the two line up. */
export const PROP_SPAN = 2.3;

/** A clapperboard: a white slate with a lime play mark, and a striped stick that opens on a
    pin at its left end. About 2 across with the stick up. `poseClapper` sways it and claps. */
export function makeClapper() {
  const obj = new THREE.Group();
  const inner = new THREE.Group();
  const ink = plastic(INK, 0.5, 0.25);
  const white = plastic(WHITE, 0.45, 0.3);
  const W = 1.62; // the flat face; the rims add RIM on every side
  const RIM = 0.075;

  const slate = slab(roundedRect(W, 0.98, 0.11), 0.34, RIM, white, ink);
  slate.position.y = -0.56;
  inner.add(slate);
  const play = slab(roundedPoly([[-0.2, -0.26], [0.27, 0], [-0.2, 0.26]], 0.06), 0.16, 0.05, plastic(LIME, 0.36, 0.4), ink);
  play.position.set(0, -0.56, 0.19);
  inner.add(play);

  /** An ink stick with white stripes leaning by `lean`, which stand a hair proud of its face. */
  const H = 0.2;
  const stick = (lean: number) => {
    const g = new THREE.Group();
    g.add(slab(roundedRect(W, H, 0.05), 0.38, RIM, ink, ink));
    const n = 5, step = W / n, wide = step * 0.52, y = H / 2 + 0.035;
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + (i + 0.5) * step;
      const l = x - wide / 2, r = x + wide / 2, k = (lean * step) / 4;
      const bar = slab(roundedPoly([[l - k, -y], [r - k, -y], [r + k, y], [l + k, y]], 0.02), 0.05, 0.012, white, white);
      bar.position.z = 0.19;
      g.add(bar);
    }
    return g;
  };
  const low = stick(-1);
  low.position.y = 0.13;
  inner.add(low);
  const arm = new THREE.Group(); // turns about the pin
  arm.position.set(-W / 2, 0.36, 0);
  const high = stick(1);
  high.position.set(W / 2, 0.13, 0);
  arm.add(high);
  inner.add(arm);

  // the open stick reaches high to the right: size and centre the board so all of it fits the slot
  const fit = new THREE.Group();
  fit.scale.setScalar(0.84);
  fit.position.set(-0.05, -0.12, 0);
  fit.add(inner);
  obj.add(fit);
  obj.userData = { inner, arm };
  poseClapper(obj, 0, true);
  return obj;
}

const CLAP_FIRST = 4.5, CLAP_EVERY = 4.6; // seconds; the cursor's rhythm, half a beat later
const CLAP_OPEN = 0.4; // how far the stick stands open at rest (rad)

/** The clapperboard's idle motion at time t (seconds): a gentle sway, and every few seconds
    a clap, halfway between two of the cursor's clicks. The stick lifts a little, snaps shut,
    stays down a moment and opens again. Reduced motion: one still pose, stick up. */
export function poseClapper(obj: THREE.Object3D, t: number, reduced: boolean) {
  const { inner, arm } = obj.userData as { inner: THREE.Group; arm: THREE.Group };
  if (reduced) {
    inner.rotation.set(0.12, -0.4, 0.06);
    inner.position.y = 0;
    arm.rotation.z = CLAP_OPEN;
    return;
  }
  // seconds into the current clap; before the first one it rests in the still pose
  const c = t < CLAP_FIRST ? Infinity : (t - CLAP_FIRST) % CLAP_EVERY;
  arm.rotation.z =
    c < 0.22 ? CLAP_OPEN + 0.16 * ease(c / 0.22)
    : c < 0.3 ? (CLAP_OPEN + 0.16) * (1 - ((c - 0.22) / 0.08) ** 2)
    : c < 0.85 ? 0
    : CLAP_OPEN * ease((c - 0.85) / 0.65);
  // the knock runs through the whole board and dies away
  const knock = c > 0.3 && c < 0.85 ? Math.exp(-(c - 0.3) * 9) * Math.cos((c - 0.3) * 34) : 0;
  inner.rotation.set(
    0.12 + Math.sin(t * 0.8) * 0.09 + knock * 0.05,
    -0.4 + Math.sin(t * 0.56) * 0.2,
    0.06 + Math.sin(t * 0.45) * 0.05 - knock * 0.05,
  );
  inner.position.y = -knock * 0.05;
}
const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/** The pointer's outline (the SVG path used on the laptop screens), about 1.7 across. */
const CURSOR_PATH: ReadonlyArray<P2> = ([[3, 2.5], [9.6, 20], [12.8, 12.8], [20, 11]] as const).map(
  ([x, y]) => [(x - 11) / 10, -(y - 11) / 10] as const,
);
const CURSOR_TIP: P2 = CURSOR_PATH[0];

/** The lime pointer as a chunky slab: lime face, ink rim. About 2 across with the rim.
    `poseCursor` sways it and makes it click. */
export function makeCursor() {
  const obj = new THREE.Group();
  const inner = new THREE.Group();
  obj.add(inner);
  const body = slab(roundedPoly(CURSOR_PATH, [0.07, 0.1, 0.06, 0.1]), 0.46, 0.1, plastic(LIME, 0.36, 0.4), plastic(INK, 0.5, 0.25));
  body.position.set(-0.05, 0.02, 0); // centre the outline on the group
  inner.add(body);
  // the click: a thin ring that opens from the tip
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.86, 1, 56),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(INK), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }),
  );
  ring.position.set(CURSOR_TIP[0] - 0.05, CURSOR_TIP[1] + 0.02, 0.2);
  ring.visible = false;
  inner.add(ring);
  obj.userData = { inner, ring };
  poseCursor(obj, 0, true);
  return obj;
}

const CLICK_EVERY = 4.6; // seconds

/** The cursor's idle motion at time t (seconds): a gentle sway toward and away from the
    visitor, and every few seconds a click (a quick dip toward its tip and a ring that opens
    from it). It never turns its back or goes edge on. Reduced motion: one still pose. */
export function poseCursor(obj: THREE.Object3D, t: number, reduced: boolean) {
  const { inner, ring } = obj.userData as { inner: THREE.Group; ring: THREE.Mesh };
  if (reduced) {
    inner.rotation.set(0.1, -0.3, 0.03);
    inner.position.set(0, 0, 0);
    inner.scale.setScalar(1);
    ring.visible = false;
    return;
  }
  // starts from the still pose (the poster's); the first click comes after about two seconds
  const c = (t + CLICK_EVERY - 2.2) % CLICK_EVERY;
  const press = c < 0.4 ? Math.sin((Math.PI * c) / 0.4) : 0;
  inner.rotation.set(
    0.1 + Math.sin(t * 0.9) * 0.1 + press * 0.14,
    -0.3 + Math.sin(t * 0.62) * 0.24 - press * 0.08,
    0.03 + Math.sin(t * 0.5) * 0.05,
  );
  inner.position.set(-0.07 * press, 0.07 * press, -0.1 * press);
  inner.scale.setScalar(1 - 0.05 * press);
  const q = (c - 0.16) / 0.75;
  ring.visible = q > 0 && q < 1;
  if (ring.visible) {
    const grow = 1 - Math.pow(1 - q, 3);
    ring.scale.setScalar(0.1 + 0.5 * grow);
    (ring.material as THREE.MeshBasicMaterial).opacity = 0.42 * (1 - q);
  }
}

/* ------------------------------------------------------------------ the objects on the cards */

/** Design: a product card wireframe with one lime action. */
export function makeUICard() {
  const g = new THREE.Group();
  const ink = plastic(INK, 0.5, 0.25);
  g.add(slab(roundedRect(2.0, 1.3, 0.2), 0.2, 0.07, plastic(WHITE, 0.45, 0.3), ink));
  const grey = plastic("#cfd0cb", 0.55, 0.15), greySide = plastic("#a9aaa5", 0.55, 0.15);
  const img = slab(roundedRect(0.6, 0.6, 0.1), 0.1, 0.035, grey, greySide);
  img.position.set(-0.55, 0.14, 0.13);
  g.add(img);
  ([[0.78, 0.36], [0.56, 0.18], [0.66, 0.0]] as const).forEach(([w, y]) => {
    const bar = slab(roundedRect(w, 0.1, 0.05), 0.08, 0.03, grey, greySide);
    bar.position.set(-0.1 + w / 2, y, 0.13);
    g.add(bar);
  });
  const btn = slab(roundedRect(0.98, 0.3, 0.15), 0.2, 0.05, plastic(LIME, 0.36, 0.4), ink);
  btn.position.set(0.3, -0.36, 0.16);
  g.add(btn);
  return g;
}

/** Frontend: code brackets, with a lime slash. */
export function makeBrackets() {
  const g = new THREE.Group();
  const ink = plastic(INK, 0.5, 0.25);
  const white = plastic(WHITE, 0.45, 0.3);
  // a chevron pointing left: tip, then the two arms (stroke 0.3 wide)
  const chevron: ReadonlyArray<P2> = [[-0.636, 0], [0.305, -0.776], [0.495, -0.544], [-0.164, 0], [0.495, 0.544], [0.305, 0.776]];
  const left = slab(roundedPoly(chevron, 0.07), 0.4, 0.09, white, ink);
  left.position.x = -1.02;
  const right = slab(roundedPoly(chevron, 0.07), 0.4, 0.09, white, ink);
  right.rotation.z = Math.PI;
  right.position.x = 1.02;
  const slash = slab(roundedPoly([[-0.38, -0.82], [-0.06, -0.82], [0.38, 0.82], [0.06, 0.82]], 0.07), 0.4, 0.09, plastic(LIME, 0.36, 0.4), ink);
  g.add(left, slash, right);
  return g;
}

/** Backend & data: a stacked database. */
export function makeDatabase() {
  const g = new THREE.Group();
  const body = plastic("#2b2c2e", 0.42, 0.5);
  const band = plastic(LIME, 0.36, 0.4);
  for (let i = 0; i < 3; i++) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.36, 64), body);
    disc.position.y = i * 0.44 - 0.44;
    g.add(disc);
    const top = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 16, 64), i === 1 ? band : body);
    top.rotation.x = Math.PI / 2;
    top.position.y = disc.position.y + 0.18;
    g.add(top);
    const bot = top.clone();
    bot.position.y = disc.position.y - 0.18;
    g.add(bot);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), band);
    dot.position.set(0.42, disc.position.y, 0.6);
    g.add(dot);
  }
  return g;
}

/** A flat triangular plate between three points: `face` on both sides, `side` on the edge. */
function plate(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, thick: number, face: THREE.Material, side: THREE.Material) {
  const e1 = b.clone().sub(a).normalize();
  const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
  const e2 = n.clone().cross(e1);
  const ac = c.clone().sub(a);
  const tri: ReadonlyArray<P2> = [[0, 0], [b.distanceTo(a), 0], [ac.dot(e1), ac.dot(e2)]];
  const m = slab(roundedPoly(tri, 0.05), thick, thick * 0.45, face, side);
  m.applyMatrix4(new THREE.Matrix4().makeBasis(e1, e2, n).setPosition(a));
  return m;
}

/** Delivery: a paper plane, white wings and a lime keel. */
export function makePlane() {
  const g = new THREE.Group();
  const ink = plastic(INK, 0.5, 0.25);
  const paper = plastic(WHITE, 0.5, 0.2);
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const nose = V(1.15, 0, 0), tailL = V(-0.95, 0.1, 0.82), tailR = V(-0.95, 0.1, -0.82), keel = V(-0.95, -0.46, 0), mid = V(-0.95, 0.2, 0);
  g.add(plate(nose, tailL, mid, 0.11, paper, ink));
  g.add(plate(nose, mid, tailR, 0.11, paper, ink));
  g.add(plate(nose, keel, mid, 0.11, plastic(LIME, 0.36, 0.4), ink));
  return g;
}

/** Video: a frame of film with a lime play mark. */
export function makePlayer() {
  const g = new THREE.Group();
  const ink = plastic(INK, 0.5, 0.25);
  const white = plastic(WHITE, 0.45, 0.3);
  g.add(slab(roundedRect(1.9, 1.44, 0.24), 0.32, 0.08, white, ink));
  for (const y of [-0.55, 0.55])
    for (let i = 0; i < 5; i++) {
      const hole = slab(roundedRect(0.17, 0.14, 0.04), 0.06, 0.015, ink, ink);
      hole.position.set((i - 2) * 0.36, y, 0.15);
      g.add(hole);
    }
  const play = slab(roundedPoly([[-0.23, -0.3], [0.32, 0], [-0.23, 0.3]], 0.07), 0.2, 0.06, plastic(LIME, 0.36, 0.4), ink);
  play.position.set(0, 0, 0.2);
  g.add(play);
  return g;
}

/** Images: a photo print of two peaks under a lime sun. */
export function makePicture() {
  const g = new THREE.Group();
  const ink = plastic(INK, 0.5, 0.25);
  g.add(slab(roundedRect(2.0, 1.56, 0.22), 0.26, 0.08, plastic(WHITE, 0.45, 0.3), ink));
  const far = slab(roundedPoly([[-0.86, -0.56], [-0.36, 0.1], [0.16, -0.56]], 0.07), 0.08, 0.025, plastic("#a9aaa5", 0.55, 0.15), ink);
  far.position.z = 0.14;
  const near = slab(roundedPoly([[-0.34, -0.56], [0.36, 0.4], [0.88, -0.56]], 0.07), 0.1, 0.03, ink, ink);
  near.position.z = 0.2;
  const disc = new THREE.Shape();
  disc.absarc(0, 0, 0.19, 0, Math.PI * 2, false);
  const sun = slab(disc, 0.12, 0.05, plastic(LIME, 0.36, 0.4), ink);
  sun.position.set(-0.48, 0.38, 0.17);
  g.add(far, near, sun);
  return g;
}

/** 3D: a cube with ink edges, one of its faces lime. */
export function makeCube() {
  const g = new THREE.Group();
  // matt, unlike the other props: its top lies flat under the rim light, which would bleach the back edges
  const ink = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(INK), roughness: 0.75, specularIntensity: 0.3, envMapIntensity: 0.9 });
  const S = 1.5; // edge to edge
  g.add(slab(roundedRect(S - 0.16, S - 0.16, 0.1), S, 0.08, ink, ink));
  const white = plastic(WHITE, 0.45, 0.3), lime = plastic(LIME, 0.36, 0.4);
  const face = (m: THREE.Material, x: number, y: number) => {
    const plate = slab(roundedRect(S - 0.42, S - 0.42, 0.07), 0.08, 0.03, m, m);
    plate.position.z = S / 2 - 0.02; // hardly proud, or it hides the edges behind it
    const turn = new THREE.Group();
    turn.rotation.set(x, y, 0);
    turn.add(plate);
    g.add(turn);
  };
  face(white, 0, 0);
  face(lime, 0, -Math.PI / 2);
  face(white, -Math.PI / 2, 0);
  return g;
}

/** The object on each of the landing's cards, in the pose it is drawn in. */
export const FAN_OBJECTS = {
  design: { make: makeUICard, pose: [-0.3, 0.46, 0.05] },
  frontend: { make: makeBrackets, pose: [-0.2, 0.44, 0.04] },
  backend: { make: makeDatabase, pose: [0.42, 0.5, 0] },
  delivery: { make: makePlane, pose: [0.5, 1.05, 0.2] },
  video: { make: makePlayer, pose: [-0.16, 0.5, 0.08] },
  images: { make: makePicture, pose: [-0.2, 0.44, 0.06] },
  "3d": { make: makeCube, pose: [0.5, 0.72, 0] },
} as const satisfies Record<string, { make: () => THREE.Object3D; pose: readonly [number, number, number] }>;

export function makeFanObject(id: keyof typeof FAN_OBJECTS) {
  const o = FAN_OBJECTS[id].make();
  const [x, y, z] = FAN_OBJECTS[id].pose;
  o.rotation.set(x, y, z);
  return o;
}
