import * as THREE from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { cloud } from "./film";
import { tokens } from "./generated/tokens";
import { Thock, THOCK_H, THOCK_W } from "./scene/thock";
import { MacBook, softShadowTexture } from "./scene/macbook";
import { FAN_OBJECTS, PROP_SPAN, makeClapper, makeCursor, makeFanObject, plastic } from "./scene/props";
import { addStudio, setupRenderer } from "./scene/lighting";
import { CAM_Z, FOV, HERO_LOOK, PROP_Z, WORK, thockLocalMatrix, thockSpot, workspaceExtent } from "./scene/stage";
import { displayFont } from "./scene/fonts";

/* Renders the still images the page shows before WebGL is ready (or without
   it): Thock on the landing screen, the props, the objects on the cards and
   the workspace; and the two pairs of pictures to compare in the Visuals
   section. Run from the dev-only page /dev/posters by `npm run posters`,
   which saves them to public/posters/ and the workspace screen quad to
   src/generated/poster-work-quad.json. */

export type PosterResult = {
  /** PNG data URLs by file stem (thock, clapper, cursor, work, obj-design, image-before …). */
  images: Record<string, string>;
  /** Corners of the laptop screen inside the work poster, as fractions of the image. */
  quad: Array<{ x: number; y: number }>;
  info: Record<string, unknown>;
};

export async function renderPosters(): Promise<PosterResult> {
const out: Record<string, string> = {};
const info: Record<string, unknown> = {};
let quadOut: Array<{ x: number; y: number }> = [];

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
setupRenderer(renderer);
document.body.appendChild(renderer.domElement);

function shoot(name: string, w: number, h: number, scene: THREE.Scene, cam: THREE.Camera) {
  renderer.setSize(w, h, false);
  renderer.render(scene, cam);
  out[name] = renderer.domElement.toDataURL("image/png");
}

/** A narrow camera that frames `viewH` world units vertically, with the live perspective (distance d). */
function tele(viewH: number, aspect: number, d: number, at = new THREE.Vector3()) {
  const fov = (2 * Math.atan(viewH / 2 / d) * 180) / Math.PI;
  const cam = new THREE.PerspectiveCamera(fov, aspect, 0.1, 200);
  cam.position.set(at.x, at.y, at.z + d);
  cam.lookAt(at);
  return cam;
}

/** The pictures to compare, 4:3 as phones show them (wide screens crop them to 16:10). */
const PAIR = { w: 1200, h: 900 };
function pair(name: string, paint: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = PAIR.w; c.height = PAIR.h;
  paint(c.getContext("2d")!);
  out[name] = c.toDataURL("image/png");
}

/** Thock on a floor tipped toward the camera, with a soft shadow under him. */
function onStand(th: Thock, scale: number, y: number, tip: number) {
  const stand = new THREE.Group();
  stand.position.y = y;
  stand.rotation.x = tip;
  th.root.scale.setScalar(scale);
  const shade = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72 * scale, 0.5 * scale),
    new THREE.MeshBasicMaterial({ color: 0x1b1b19, alphaMap: softShadowTexture("round"), transparent: true, opacity: 0.3, depthWrite: false }),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.position.set(0, -0.01, 0.05 * scale);
  stand.add(shade, th.root);
  return stand;
}

/** Turns a posed Thock into his mesh: paper-coloured solids that hide what is behind them, with the
    lines of a modelling program on top. The legends and the shadow are left out, and of the smile
    only the outline stays. */
function asMesh(root: THREE.Object3D) {
  const solid = new THREE.MeshBasicMaterial({ color: new THREE.Color("#fbfbf8"), polygonOffset: true, polygonOffsetFactor: 1.6, polygonOffsetUnits: 1 });
  const line = new LineMaterial({ color: new THREE.Color(tokens.color.page.ink).getHex(), linewidth: 2.6 });
  line.resolution.set(PAIR.w, PAIR.h);
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => { if (o instanceof THREE.Mesh) meshes.push(o); });
  // where one ball sinks into another (the eyes into the body), its lines end at the surface
  const balls = meshes.filter((m) => m.geometry instanceof THREE.SphereGeometry && m.geometry.parameters.radius < 1);
  const buried = (p: THREE.Vector3, self: THREE.Mesh) => balls.some((b) => b !== self && b.worldToLocal(p.clone()).length() < (b.geometry as THREE.SphereGeometry).parameters.radius);
  for (const m of meshes) {
    if (m.geometry instanceof THREE.PlaneGeometry) {
      m.visible = false;
      // the smile is the one print with a fine grid, bent to the body: follow its D shape across it
      const { widthSegments: w, heightSegments: h } = m.geometry.parameters;
      if (w > 1) m.parent!.add(new LineSegments2(new LineSegmentsGeometry().setPositions(smileLines(m.geometry, w, h)), line));
      continue;
    }
    m.material = solid;
    if (m.geometry instanceof THREE.SphereGeometry && !balls.includes(m)) continue; // the catchlights
    const all = m.geometry instanceof THREE.SphereGeometry ? ballLines(m.geometry.parameters.radius) : capLines(m.geometry);
    const pts: number[] = [];
    for (let i = 0; i < all.length; i += 6) {
      const middle = new THREE.Vector3(all[i] + all[i + 3], all[i + 1] + all[i + 4], all[i + 2] + all[i + 5]).multiplyScalar(0.5);
      if (!buried(m.localToWorld(middle), m)) pts.push(...all.slice(i, i + 6));
    }
    m.add(new LineSegments2(new LineSegmentsGeometry().setPositions(pts), line));
  }
}

/** The outline of the smile (smileTexture in thock.ts), on the bent grid it is printed on. */
function smileLines(g: THREE.BufferGeometry, w: number, h: number) {
  const d = new THREE.Shape();
  d.moveTo(0.1, 0.12);
  d.quadraticCurveTo(0.5, 0.18, 0.9, 0.12);
  d.quadraticCurveTo(0.935, 0.11, 0.93, 0.2);
  d.bezierCurveTo(0.87, 0.92, 0.13, 0.92, 0.07, 0.2);
  d.quadraticCurveTo(0.065, 0.11, 0.1, 0.12);
  const at = ({ x, y }: THREE.Vector2) => {
    const p = (i: number, j: number) => new THREE.Vector3().fromBufferAttribute(g.attributes.position, j * (w + 1) + i);
    const i = Math.min(w - 1, Math.floor(x * w)), j = Math.min(h - 1, Math.floor(y * h)), u = x * w - i, v = y * h - j;
    return p(i, j).lerp(p(i + 1, j), u).lerp(p(i, j + 1).lerp(p(i + 1, j + 1), u), v);
  };
  const pts = d.getPoints(24).map(at);
  return pts.slice(1).flatMap((b, k) => [...pts[k].toArray(), ...b.toArray()]);
}

/** Meridians and parallels of a sphere, as pairs of points. */
function ballLines(r: number) {
  const out: number[] = [], [M, P] = r > 0.1 ? [20, 12] : r > 0.05 ? [12, 8] : [8, 6];
  const at = (a: number, b: number) => [-r * Math.cos(a) * Math.sin(b), r * Math.cos(b), r * Math.sin(a) * Math.sin(b)];
  for (let i = 0; i < M; i++) for (let k = 0; k < 40; k++) out.push(...at((i / M) * 2 * Math.PI, (k / 40) * Math.PI), ...at((i / M) * 2 * Math.PI, ((k + 1) / 40) * Math.PI));
  for (let j = 1; j < P; j++) for (let k = 0; k < 64; k++) out.push(...at((k / 64) * 2 * Math.PI, (j / P) * Math.PI), ...at(((k + 1) / 64) * 2 * Math.PI, (j / P) * Math.PI));
  return out;
}

/** Lines along the Esc keycap (capGeometry in thock.ts: 19 rings of 4 × 13 points, corner by corner). */
function capLines(g: THREE.BufferGeometry) {
  const pos = g.attributes.position, N = 52, C = 13, out: number[] = [];
  const at = (ring: number, i: number) => new THREE.Vector3().fromBufferAttribute(pos, ring * N + (i % N));
  /** A point `t` of the way along the straight side that follows corner c. */
  const side = (ring: number, c: number, t: number) => at(ring, c * C + C - 1).lerp(at(ring, ((c + 1) % 4) * C), t);
  const seg = (a: THREE.Vector3, b: THREE.Vector3) => out.push(a.x, a.y, a.z, b.x, b.y, b.z);
  for (const ring of [0, 2, 4, 6, 12, 18]) for (let i = 0; i < N; i++) seg(at(ring, i), at(ring, i + 1));
  for (let ring = 0; ring < 18; ring++)
    for (let c = 0; c < 4; c++) {
      for (const i of [0, 6, 12]) seg(at(ring, c * C + i), at(ring + 1, c * C + i));
      for (const t of [0.25, 0.5, 0.75]) seg(side(ring, c, t), side(ring + 1, c, t));
    }
  for (const c of [0, 1]) for (const t of [0, 0.25, 0.5, 0.75, 1]) seg(side(18, c, t), side(18, c + 2, 1 - t)); // across the top
  return out;
}

function studio() {
  const s = new THREE.Scene();
  const st = addStudio(renderer, s);
  return { scene: s, env: st.env };
}

{
  if (document.fonts) {
    await document.fonts.load(`800 64px ${displayFont()}`).catch(() => {});
    await document.fonts.ready;
  }

  // 1. Thock on the landing screen: the slot is his box, soles to helmet, mitt to mitt
  {
    const { scene, env } = studio();
    const th = new Thock(env);
    th.root.rotation.set(HERO_LOOK.pitch, HERO_LOOK.yaw, 0, "YXZ");
    th.lookAt2D(0.15, 0);
    th.update(1, 0, true);
    scene.add(th.root);
    th.root.updateMatrixWorld(true);
    const heroCam = tele(THOCK_H, THOCK_W / THOCK_H, 14.8, new THREE.Vector3(0, THOCK_H / 2, 0));
    th.fadeLegends(heroCam.position);
    const box = new THREE.Box3().setFromObject(th.root, true);
    info.heroBox = { min: box.min.toArray(), max: box.max.toArray() };
    const aspect = THOCK_W / THOCK_H;
    shoot("poster-thock", 600, Math.round(600 / aspect), scene, heroCam);
  }

  // 2. the floating props at rest, framed exactly as their slots are (PROP_SPAN tall, seen
  //    from the live camera's distance), so the still and the live prop line up
  {
    for (const [name, make] of [["poster-clapper", makeClapper], ["poster-cursor", makeCursor]] as const) {
      const { scene } = studio();
      scene.add(make());
      shoot(name, 320, 320, scene, tele(PROP_SPAN, 1, CAM_Z - PROP_Z));
    }
  }

  // 3. the objects on the landing's cards
  {
    for (const id of Object.keys(FAN_OBJECTS) as Array<keyof typeof FAN_OBJECTS>) {
      const { scene } = studio();
      const o = makeFanObject(id);
      scene.add(o);
      const box = new THREE.Box3().setFromObject(o);
      const size = box.getSize(new THREE.Vector3());
      const c = box.getCenter(new THREE.Vector3());
      shoot(`obj-${id}`, 420, 420, scene, tele(Math.max(size.x, size.y) * 1.1, 1, 30, c));
    }
  }

  // 4. the workspace, fitted like the live panel (padding 10%)
  {
    const W = 1500, H = 1200;
    const { scene, env } = studio();
    const cam = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 100);
    cam.position.set(0, 0, CAM_Z);
    cam.lookAt(0, 0, 0);
    const fit = workspaceExtent();
    const halfH = CAM_Z * Math.tan((FOV * Math.PI) / 360);
    const ppu = H / (2 * halfH);
    const k = Math.min((W * 0.8) / (fit.w * ppu), (H * 0.8) / (fit.h * ppu));
    const work = new THREE.Group();
    const mac = new MacBook();
    mac.setLid(WORK.lid);
    work.add(mac.root);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.0), new THREE.MeshBasicMaterial({ color: 0x1b1b19, alphaMap: softShadowTexture("rect"), transparent: true, opacity: 0.42, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -0.004, 0.02);
    work.add(shadow);
    const spot = thockSpot(0);
    const fs = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.48), new THREE.MeshBasicMaterial({ color: 0x1b1b19, alphaMap: softShadowTexture("round"), transparent: true, opacity: 0.3, depthWrite: false }));
    fs.rotation.x = -Math.PI / 2;
    fs.position.set(spot.x, -0.003, spot.z + 0.02);
    fs.scale.setScalar(spot.s);
    work.add(fs);
    work.rotation.set(WORK.pitch, WORK.yaw, 0, "YXZ");
    work.scale.setScalar(k);
    work.position.set(-fit.cx * k, -fit.cy * k, 0);
    scene.add(work);
    const th = new Thock(env);
    const m = new THREE.Matrix4().compose(work.position, work.quaternion, new THREE.Vector3(k, k, k)).multiply(thockLocalMatrix(thockSpot(0)));
    m.decompose(th.root.position, th.root.quaternion, th.root.scale);
    scene.add(th.root);
    work.updateMatrixWorld(true);
    th.root.updateMatrixWorld(true);
    const quad = [0, 1, 2, 3].map(() => new THREE.Vector3());
    mac.screenQuad(cam.position, quad);
    const centre = quad[0].clone().add(quad[2]).multiplyScalar(0.5);
    th.lookAtWorld(centre);
    th.update(1, 0, true);
    th.fadeLegends(cam.position);
    shoot("poster-work", W, H, scene, cam);
    quadOut = quad.map((p) => {
      const v = p.clone().project(cam);
      return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 };
    });
  }

  // 5. Images, before and after (src/ui/compare.tsx): one pose of Thock, once as a poor snapshot
  //    and once as the picture it should have been. The subject keeps clear of the top and bottom
  //    twelfth, which wide screens crop.
  {
    const { scene, env } = studio();
    const cam = new THREE.PerspectiveCamera(FOV, PAIR.w / PAIR.h, 0.1, 100);
    cam.position.set(0, 0, 16);
    const th = new Thock(env);
    const stand = onStand(th, 4.3, -1.62, 0.16);
    th.root.rotation.y = -0.16;
    th.lookAt2D(0.1, 0.05);
    th.hop();
    for (let k = 0; k < 15; k++) th.update(1 / 60, k / 60, false); // the top of the hop
    scene.add(stand);
    scene.updateMatrixWorld(true);
    th.fadeLegends(cam.position);

    // the snapshot: a dim grey room, too few pixels, washed out, grainy
    const rough = document.createElement("canvas");
    rough.width = 132; rough.height = 99;
    renderer.setSize(PAIR.w, PAIR.h, false);
    renderer.render(scene, cam);
    const r = rough.getContext("2d")!;
    r.fillStyle = "#969588"; r.fillRect(0, 0, 132, 99);
    r.fillStyle = "#827f72"; r.fillRect(0, 74, 132, 25);
    r.imageSmoothingQuality = "high";
    r.drawImage(renderer.domElement, 0, 0, 132, 99);
    pair("image-before", (g) => {
      g.filter = "saturate(0.55) contrast(0.74) brightness(0.92) blur(5px)";
      g.drawImage(rough, -8, -6, PAIR.w + 16, PAIR.h + 12);
      g.filter = "none";
      let seed = 11;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let y = 0; y < PAIR.h; y += 6)
        for (let x = 0; x < PAIR.w; x += 6) {
          const v = rnd() - 0.5;
          g.fillStyle = v > 0 ? `rgba(255,255,255,${v * 0.11})` : `rgba(0,0,0,${-v * 0.13})`;
          g.fillRect(x, y, 6, 6);
        }
    });

    // the finished picture: sharp, in its own colours, on a cloud in a lime sky
    const white = plastic("#fbfbf8", 0.45, 0.3), ink = plastic(tokens.color.page.ink, 0.5, 0.25);
    for (const [x, y, z, k] of [[0.1, -2.5, -0.6, 2.3], [-2.35, 0.45, -2, 0.85], [2.45, 0.8, -2.4, 1.0], [2.5, -1.6, 0.6, 0.95], [-2.5, -1.85, 0.8, 1.05]]) {
      const c = cloud(white, ink);
      c.position.set(x, y, z);
      c.scale.setScalar(k);
      scene.add(c);
    }
    renderer.render(scene, cam);
    pair("image-after", (g) => {
      g.fillStyle = tokens.color.page.lime; g.fillRect(0, 0, PAIR.w, PAIR.h);
      g.drawImage(renderer.domElement, 0, 0);
    });
  }

  // 6. 3D, from the mesh to the finished model: the same Thock twice, first as lines
  {
    const { scene, env } = studio();
    const cam = new THREE.PerspectiveCamera(FOV, PAIR.w / PAIR.h, 0.1, 100);
    cam.position.set(0, 0, 16);
    const th = new Thock(env);
    const stand = onStand(th, 4.5, -1.3, 0.42);
    th.root.rotation.y = -0.42;
    th.wave();
    for (let k = 0; k < 40; k++) th.update(1 / 60, k / 60, false);
    th.lookAtWorld(cam.position);
    scene.add(stand);
    scene.updateMatrixWorld(true);
    th.fadeLegends(cam.position);
    renderer.setSize(PAIR.w, PAIR.h, false);
    renderer.render(scene, cam);
    pair("model-finished", (g) => {
      g.fillStyle = tokens.color.page.paper; g.fillRect(0, 0, PAIR.w, PAIR.h);
      g.drawImage(renderer.domElement, 0, 0);
    });
    asMesh(stand);
    renderer.render(scene, cam);
    const { canvas, dot } = tokens.color.screen.tool;
    pair("model-mesh", (g) => {
      g.fillStyle = canvas; g.fillRect(0, 0, PAIR.w, PAIR.h);
      g.fillStyle = dot;
      for (let y = 22; y < PAIR.h; y += 44) for (let x = 24; x < PAIR.w; x += 44) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); }
      g.drawImage(renderer.domElement, 0, 0);
    });
  }
}
renderer.dispose();
renderer.domElement.remove();
// file stems as they live in public/posters/
const names: Record<string, string> = { "poster-thock": "thock", "poster-clapper": "clapper", "poster-cursor": "cursor", "poster-work": "work" };
const images: Record<string, string> = {};
for (const [k, v] of Object.entries(out)) images[names[k] ?? k] = v;
return { images, quad: quadOut, info };
}
