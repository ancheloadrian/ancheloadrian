import * as THREE from "three";
import { profile } from "../../content";
import { ringPts } from "../../scene/thock";
import { sections, type Section } from "../sections";
import { drawing } from "../words";
import { CAP, DESK_Y, LAYOUT, PAL, PLATE_Y, RIM, TAPER, TOP_Y, U, type KeyType } from "./config";
import { damp } from "./util";

/* The keyboard: desk mat, case, plate, 60 keycaps with their legends, the markers over the section
   keys, the light under the keys and the springs that make them bounce. */

export type Key = {
  code: string;
  label: string;
  /** Width in key units. */
  w: number;
  type: KeyType;
  /** The part of the CV under it, and its colour as light. */
  section: Section | null;
  tint: THREE.Color | null;
  /** Its middle, and the half extents of its flat top and of its base. */
  x: number; z: number;
  hx: number; hz: number;
  bx: number; bz: number;
  /** The spring: how far it is off its resting height, how fast it moves, and whether Thock stands on it. */
  off: number; vel: number; load: boolean;
  broken: boolean;
  opened: boolean;
  /** Extra light in the cap: after a hit, and while he stands on it. */
  flash: number; lit: number;
  group: THREE.Group;
  cap: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  legend: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  marker: THREE.Mesh | null;
  halo: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | null;
};

/** A keycap as the board's own: a rounded rectangle that tapers from a wide base to a smaller top with a
    soft edge. hx, hz: half extents of the flat top; origin: the centre of the base. (Thock's helmet is
    the same key with a finer wall, see capGeometry in scene/thock.ts.) */
function keycap(hx: number, hz: number) {
  const seg = 4, N = 4 * (seg + 1), h = CAP.h;
  const prof = [[TAPER, 0, 0.2], [0.06, h - 0.17, 0.16], [0.02, h - 0.05, 0.14], [0, h, 0.13], [-0.07, h, 0.09]];
  const pos: number[] = [], idx: number[] = [];
  for (const [off, y, r] of prof) ringPts(hx + off, hz + off, Math.min(r, hx + off - 0.001, hz + off - 0.001), y, seg, pos);
  pos.push(0, h, 0);
  const R = prof.length;
  for (let j = 0; j < R - 1; j++) {
    for (let i = 0; i < N; i++) {
      const a = j * N + i, b = j * N + ((i + 1) % N), c = a + N, d = b + N;
      idx.push(a, c, b, b, c, d);
    }
  }
  const centre = R * N, last = (R - 1) * N;
  for (let i = 0; i < N; i++) idx.push(centre, last + ((i + 1) % N), last + i);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function roundedRect(hx: number, hz: number, r: number) {
  const s = new THREE.Shape();
  s.moveTo(-hx + r, -hz); s.lineTo(hx - r, -hz); s.quadraticCurveTo(hx, -hz, hx, -hz + r);
  s.lineTo(hx, hz - r); s.quadraticCurveTo(hx, hz, hx - r, hz);
  s.lineTo(-hx + r, hz); s.quadraticCurveTo(-hx, hz, -hx, hz - r);
  s.lineTo(-hx, -hz + r); s.quadraticCurveTo(-hx, -hz, -hx + r, -hz);
  return s;
}

const standard = (color: THREE.ColorRepresentation, roughness: number, more?: THREE.MeshStandardMaterialParameters) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...more });

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.round(w); c.height = Math.round(h);
  const g = c.getContext("2d");
  if (!g) throw new Error("This browser has no 2D canvas");
  return { c, g };
};
/** A canvas as a picture on a material. */
function picture(c: HTMLCanvasElement, anisotropy: number) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

/** Letters with air between them, centred on x. */
function spaced(g: CanvasRenderingContext2D, text: string, x: number, y: number, gap: number) {
  const widths = [...text].map((ch) => g.measureText(ch).width);
  let at = x - (widths.reduce((a, b) => a + b + gap, 0) - gap) / 2;
  g.textAlign = "left";
  [...text].forEach((ch, i) => { g.fillText(ch, at, y); at += widths[i] + gap; });
}

const LEGEND_PPU = 128; // pixels per world unit
const INK = "rgba(19,29,56,0.86)";
/** Small print gets lighter as the picture shrinks it, so it starts darker. */
const SMALL_INK = "rgb(19,29,56)";

/** How many rings of light can be on the board at once. */
const WAVES = 5;
const WAVE_GLSL = `uniform vec4 uWaveA[${WAVES}]; uniform vec4 uWaveB[${WAVES}];
vec3 kbWaves(vec2 p) {
  vec3 c = vec3(0.0);
  for (int i = 0; i < ${WAVES}; i++) { float d = (distance(p, uWaveA[i].xy) - uWaveA[i].z) / uWaveA[i].w; c += uWaveB[i].rgb * uWaveB[i].a * exp(-d * d); }
  return c;
}`;
const FLAT_VERTEX = "varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";

const SPRING = 520, DAMPING = 22, WAVE_SPEED = 30;

export function createBoard(scene: THREE.Scene, anisotropy: number, font: string) {
  const keys: Key[] = [];
  const byCode = new Map<string, Key>();
  const root = new THREE.Group();
  scene.add(root);

  /** What the light under the keys is doing, shared by every material that catches it. */
  const light = {
    /** The plain light under the keys: how strong, its white, and how much of it reaches the desk. */
    uGlow: { value: 0 },
    uGlowC: { value: new THREE.Color(1, 1, 1) },
    uPool: { value: 0 },
    /** Each ring: centre x, centre z, radius, width; and its colour and strength. */
    uWaveA: { value: Array.from({ length: WAVES }, () => new THREE.Vector4(0, 0, 0, 1)) },
    uWaveB: { value: Array.from({ length: WAVES }, () => new THREE.Vector4(0, 0, 0, 0)) },
    /** The small warm light Thock carries at night: x, z, –, strength. */
    uLamp: { value: new THREE.Vector4(0, 0, 0, 0) },
  };
  const waves = Array.from({ length: WAVES }, () => ({ on: false, r: 0, speed: 0, reach: 1, s: 0 }));
  const ripples: Array<{ x: number; z: number; t: number; amp: number }> = [];
  const redraw: Array<() => void> = []; // everything with letters on it, once more when the font has arrived

  /** Lets a material pick up the light from under the keys near the plate, so that the skirts of the caps
      catch it. It is one quiet white on purpose: colour on this board means a section. */
  function glowing<M extends THREE.MeshStandardMaterial>(mat: M): M {
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, light);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vKbPos;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvKbPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>\nuniform vec3 uGlowC; uniform float uGlow; uniform vec4 uLamp;\nvarying vec3 vKbPos;\n${WAVE_GLSL}`)
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
totalEmissiveRadiance += uGlowC * uGlow * (1.0 - smoothstep(0.0, 0.62, vKbPos.y)) * step(-0.05, vKbPos.y);
// a passing ring lights the skirts strongly and the tops a little, the way light leaks up between real keycaps
totalEmissiveRadiance += kbWaves(vKbPos.xz) * ((1.0 - smoothstep(0.05, 0.85, vKbPos.y)) * 1.15 + 0.13) * step(-0.05, vKbPos.y);
{ vec2 kbL = vKbPos.xz - uLamp.xy; totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.86, 0.66) * uLamp.w * exp(-dot(kbL, kbL) * 0.09); }`);
    };
    return mat;
  }

  /* ------------------------------------------------------------ desk mat, with its blueprint grid and dimensions */
  const deskMat = (() => {
    const { c, g } = canvas(512, 512);
    g.fillStyle = PAL.mat; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "rgba(170,198,255,0.13)"; g.lineWidth = 1.5; // a line every 1u
    for (let p = 128; p < 512; p += 128) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.moveTo(0, p); g.lineTo(512, p); g.stroke(); }
    g.strokeStyle = "rgba(170,198,255,0.3)"; g.lineWidth = 4; // a heavier one every 4u
    g.strokeRect(0, 0, 512, 512);
    const tex = picture(c, anisotropy);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(90, 90); tex.offset.set(0.125, 0.125);
    const mat = standard(0xffffff, 0.95, { map: tex });
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(720, 720).rotateX(-Math.PI / 2), mat);
    desk.position.y = DESK_Y; desk.receiveShadow = true;
    scene.add(desk);

    // the same light spilling onto the desk around the case: after dark, or when a ring of light runs out over the edge
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 26).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        uniforms: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: FLAT_VERTEX,
        fragmentShader: `uniform vec3 uGlowC; uniform float uPool; varying vec2 vP;\n${WAVE_GLSL}
float sdBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main() {
  float d = sdBox(vP, vec2(${RIM.ox.toFixed(2)}, ${RIM.oz.toFixed(2)}), 0.75);
  float a = exp(-max(d, 0.0) * 0.95) * smoothstep(-0.6, 0.0, d);
  gl_FragColor = vec4((uGlowC * uPool + kbWaves(vP) * 0.6) * a, 1.0);
}`,
      }),
    );
    pool.position.y = DESK_Y + 0.012;
    scene.add(pool);
    return mat;
  })();

  /** A note drawn on the desk, `w` × `d` units around (x, z), at 60 pixels a unit. */
  function note(x: number, z: number, w: number, d: number, paint: (g: CanvasRenderingContext2D, p: number) => void) {
    const p = 60, { c, g } = canvas(w * p, d * p), tex = picture(c, anisotropy);
    const draw = () => {
      g.clearRect(0, 0, c.width, c.height);
      g.strokeStyle = g.fillStyle = "rgba(214,228,255,0.62)"; g.lineWidth = 2; g.textBaseline = "middle";
      paint(g, p);
      tex.needsUpdate = true;
    };
    draw(); redraw.push(draw);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), standard(0xffffff, 1, { map: tex, transparent: true, depthWrite: false }));
    m.position.set(x, DESK_Y + 0.008, z); m.receiveShadow = true;
    scene.add(m);
  }
  const arrow = (g: CanvasRenderingContext2D, x: number, y: number, dir: number) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + dir * 16, y - 6); g.lineTo(x + dir * 16, y + 6); g.closePath(); g.fill(); };
  /** A measurement on its line: the line stops for it. */
  const measure = (g: CanvasRenderingContext2D, text: string, x: number, y: number) => {
    g.font = `700 25px ${font}`; g.textAlign = "center";
    const w = g.measureText(text).width + 26;
    g.clearRect(x - w / 2, y - 16, w, 32);
    g.fillText(text, x, y + 1);
  };
  // along the front edge: 15u wide, and the title block under it
  note(0, 9.9, 34, 6.6, (g, p) => {
    const x0 = 2 * p, x1 = 32 * p, y = p;
    g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0, y + 14); g.moveTo(x1, 0); g.lineTo(x1, y + 14); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
    arrow(g, x0, y, 1); arrow(g, x1, y, -1);
    measure(g, drawing.width, 17 * p, y);
    const by = 2.2 * p, bw = 11.6 * p, bh = 3.6 * p;
    g.strokeRect(x0, by, bw, bh);
    g.beginPath(); g.moveTo(x0, by + bh * 0.6); g.lineTo(x0 + bw, by + bh * 0.6); g.moveTo(x0 + bw * 0.7, by + bh * 0.6); g.lineTo(x0 + bw * 0.7, by + bh); g.stroke();
    g.textAlign = "left";
    g.font = `800 54px ${font}`; g.fillText(profile.fullName.toUpperCase(), x0 + 24, by + bh * 0.24);
    g.font = `700 25px ${font}`; g.fillText(profile.role, x0 + 26, by + bh * 0.47);
    g.font = `700 22px ${font}`; g.fillText(drawing.plate, x0 + 24, by + bh * 0.8);
    g.fillText(drawing.unit, x0 + bw * 0.7 + 20, by + bh * 0.8);
  });
  // along the right edge: 5u deep
  note(18.3, 0, 3, 12.4, (g, p) => {
    const y0 = 1.2 * p, y1 = 11.2 * p, x = 1.5 * p;
    g.beginPath(); g.moveTo(0, y0); g.lineTo(x + 14, y0); g.moveTo(0, y1); g.lineTo(x + 14, y1); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke();
    const turned = (y: number, paint: () => void) => { g.save(); g.translate(x, y); g.rotate(Math.PI / 2); paint(); g.restore(); };
    turned(y0, () => arrow(g, 0, 0, 1));
    turned(y1, () => arrow(g, 0, 0, -1));
    turned(6.2 * p, () => measure(g, drawing.depth, 0, 0));
  });

  /* ------------------------------------------------------------ case, plate, cable */
  {
    const caseMat = standard(PAL.case, 0.5, { metalness: 0.05 });
    const block = (shape: THREE.Shape, depth: number) => {
      const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 10 }).rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(g, caseMat);
      m.castShadow = m.receiveShadow = true;
      root.add(m);
      return m;
    };
    const rim = roundedRect(RIM.ox - 0.05, RIM.oz - 0.05, 0.75);
    rim.holes.push(roundedRect(RIM.ix + 0.05, RIM.iz + 0.05, 0.3));
    block(rim, RIM.y - 0.05);
    block(roundedRect(RIM.ox - 0.05, RIM.oz - 0.05, 0.75), 0.8).position.y = -0.85;

    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(RIM.ix * 2 + 0.3, RIM.iz * 2 + 0.3).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        uniforms: light, vertexShader: FLAT_VERTEX,
        fragmentShader: `uniform vec3 uGlowC; uniform float uGlow; varying vec2 vP;\n${WAVE_GLSL}
void main() { vec3 lin = vec3(0.012, 0.014, 0.024) + uGlowC * 0.2 * uGlow + kbWaves(vP) * 0.55; gl_FragColor = vec4(pow(lin, vec3(0.4545)), 1.0); }`,
      }),
    );
    plate.position.y = PLATE_Y + 0.004;
    root.add(plate);

    // the USB cable trailing off the back of the board
    const way = [[-9, -0.45, -5.9], [-9, -0.62, -7.3], [-9.6, -0.84, -9.2], [-12.5, -0.84, -12], [-13.5, -0.84, -17], [-10, -0.84, -24], [-14, -0.84, -40], [-10, -0.84, -70]];
    const rubber = standard("#1b2238", 0.7);
    const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(way.map(([x, y, z]) => new THREE.Vector3(x, y, z))), 80, 0.16, 8, false), rubber);
    cable.receiveShadow = true;
    const plug = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.36, 0.5), rubber);
    plug.position.set(-9, -0.45, -6.1);
    for (const m of [cable, plug]) { m.castShadow = true; scene.add(m); }
  }

  /** Where Esc should be there is only the switch: Thock is wearing the keycap. */
  function bareSwitch(x: number, z: number) {
    const g = new THREE.Group(), dark = standard("#232733", 0.6), red = standard(PAL.signal, 0.5);
    const box = (w: number, h: number, d: number, y: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.y = y; m.castShadow = m.receiveShadow = true;
      g.add(m);
    };
    box(1.3, 0.4, 1.3, 0.2, dark); box(1.1, 0.24, 1.1, 0.52, dark);
    box(0.42, 0.3, 0.13, 0.78, red); box(0.13, 0.3, 0.42, 0.78, red);
    g.position.set(x, 0, z);
    root.add(g);
  }

  /* ------------------------------------------------------------ keys */
  /** Paints a key's legend. `opaque` lays the cap's colour under it: the shards of a broken key use that, so
      that each piece carries its part of the letter. */
  function drawLegend(key: Pick<Key, "label" | "type" | "section">, g: CanvasRenderingContext2D, opaque?: string) {
    const W = g.canvas.width, H = g.canvas.height;
    const type = (weight: number, size: number) => { g.font = `${weight} ${Math.round(H * size)}px ${font}`; };
    g.clearRect(0, 0, W, H);
    if (opaque) { g.fillStyle = opaque; g.fillRect(0, 0, W, H); }
    g.fillStyle = "rgba(255,255,255,0.14)";
    g.beginPath(); g.roundRect(9, 9, W - 18, H - 18, 14); g.fill();
    g.fillStyle = INK;
    g.textBaseline = "middle"; g.textAlign = "center";
    if (key.section) {
      type(800, 0.5); g.fillText(key.label, W / 2, H * 0.44);
      g.fillStyle = SMALL_INK;
      type(800, 0.1); spaced(g, key.section.cap, W / 2, H * 0.84, H * 0.012);
    } else if (key.type === "space") {
      type(800, 0.25); spaced(g, profile.fullName.toUpperCase(), W / 2, H * 0.43, H * 0.075);
      g.fillStyle = "rgba(19,29,56,0.74)";
      type(700, 0.1); spaced(g, profile.role.toUpperCase(), W / 2, H * 0.75, H * 0.035);
    } else if (key.type === "mod") {
      g.textAlign = "left";
      type(800, 0.165); g.fillText(key.label, H * 0.15, H * 0.77);
    } else {
      type(800, 0.42); g.fillText(key.label, W / 2, H * 0.53);
    }
  }
  const legendCanvas = (key: Pick<Key, "hx" | "hz">) => canvas(key.hx * 2 * LEGEND_PPU, key.hz * 2 * LEGEND_PPU);

  const capMats = { alpha: glowing(standard(PAL.cap, 0.62)), mod: glowing(standard(PAL.capMod, 0.62)) };
  const capGeos = new Map<number, THREE.BufferGeometry>();
  const markerGeo = new THREE.OctahedronGeometry(0.13);
  const haloTex = (() => {
    const { c, g } = canvas(128, 128), r = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,0.9)"); r.addColorStop(0.45, "rgba(255,255,255,0.35)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();

  LAYOUT.forEach((row, r) => {
    let cursor = 0;
    for (const [code, label, w, type = "alpha"] of row) {
      const x = (-7.5 + cursor + w / 2) * U, z = (r - 2) * U;
      cursor += w;
      if (type === "bare") { bareSwitch(x, z); continue; }
      const section = sections.find((s) => s.code === code) ?? null;
      const tint = section ? new THREE.Color(section.color) : null;
      const hx = (w * U - CAP.topGap) / 2, hz = (U - CAP.topGap) / 2;
      const mat = tint ? glowing(standard(tint, 0.55, { emissive: tint, emissiveIntensity: 0 })) : type === "mod" ? capMats.mod : capMats.alpha;
      const geo = capGeos.get(w) ?? keycap(hx, hz);
      capGeos.set(w, geo);

      const group = new THREE.Group();
      group.position.set(x, 0, z);
      const cap = new THREE.Mesh(geo, mat);
      cap.position.y = CAP.y0; cap.castShadow = cap.receiveShadow = true;
      const { c, g } = legendCanvas({ hx, hz }), tex = picture(c, Math.min(8, anisotropy));
      const draw = () => { drawLegend({ label, type, section }, g); tex.needsUpdate = true; };
      draw(); redraw.push(draw);
      const legend = new THREE.Mesh(
        new THREE.PlaneGeometry(hx * 2, hz * 2).rotateX(-Math.PI / 2),
        standard(0xffffff, 0.7, { map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      );
      legend.position.y = TOP_Y + 0.004; legend.receiveShadow = true; legend.renderOrder = 1;
      group.add(cap, legend);
      if (code === "KeyF" || code === "KeyJ") { // homing bars, as on a real board
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.035, 0.055), mat);
        bar.position.set(0, TOP_Y + 0.012, hz - 0.2);
        group.add(bar);
      }
      root.add(group);

      const key: Key = {
        code, label, w, type, section, tint, x, z, hx, hz, bx: hx + TAPER, bz: hz + TAPER,
        off: 0, vel: 0, load: false, broken: false, opened: false, flash: 0, lit: 0, group, cap, legend, marker: null, halo: null,
      };
      if (tint) {
        key.marker = new THREE.Mesh(markerGeo, new THREE.MeshBasicMaterial({ color: tint }));
        key.marker.position.set(x, TOP_Y + 0.5, z - 0.56);
        key.halo = new THREE.Mesh(
          new THREE.PlaneGeometry(3.7, 3.7).rotateX(-Math.PI / 2),
          new THREE.MeshBasicMaterial({ map: haloTex, color: tint, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 }),
        );
        key.halo.position.set(x, PLATE_Y + 0.02, z);
        scene.add(key.marker, key.halo);
      }
      keys.push(key);
      byCode.set(code, key);
    }
  });

  /* ------------------------------------------------------------ behaviour */
  /** A slam sends a wave across the board: each key gets a kick as the front passes it. */
  function ripple(x: number, z: number, amp: number) {
    ripples.push({ x, z, t: 0, amp });
  }
  /** A ring of light from (x, z). Without a colour it is the plain white. The oldest gives way when all are in use. */
  function ring(x: number, z: number, color: THREE.Color | null, s: number, o: { speed?: number; reach?: number; width?: number } = {}) {
    let i = waves.findIndex((w) => !w.on);
    if (i < 0) i = waves.reduce((old, w, k) => (w.r / w.reach > waves[old].r / waves[old].reach ? k : old), 0);
    const c = color ?? light.uGlowC.value;
    Object.assign(waves[i], { on: true, r: 0, speed: o.speed ?? 9, reach: o.reach ?? 4, s });
    light.uWaveA.value[i].set(x, z, 0, o.width ?? 0.75);
    light.uWaveB.value[i].set(c.r, c.g, c.b, s);
  }

  let night = 0;
  function update(dt: number, t: number) {
    waves.forEach((w, i) => {
      if (!w.on) return;
      w.r += w.speed * dt;
      const left = Math.max(0, 1 - w.r / w.reach);
      w.on = left > 0;
      light.uWaveA.value[i].z = w.r;
      light.uWaveB.value[i].w = w.s * left * Math.sqrt(left);
    });
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i], r0 = rp.t * WAVE_SPEED;
      rp.t += dt;
      const r1 = rp.t * WAVE_SPEED;
      for (const k of keys) {
        if (k.broken) continue;
        const d = Math.hypot(k.x - rp.x, k.z - rp.z);
        if (d > 0.6 && d > r0 && d <= r1) k.vel += rp.amp * 3.4 * Math.exp(-d / 7.5);
      }
      if (r1 > 42) ripples.splice(i, 1);
    }
    for (const k of keys) {
      const rest = k.load ? -0.055 : 0;
      k.vel += (-SPRING * (k.off - rest) - DAMPING * k.vel) * dt;
      k.off += k.vel * dt;
      if (k.off < -0.3) { k.off = -0.3; if (k.vel < 0) k.vel *= -0.25; }
      if (k.off > 0.3) { k.off = 0.3; if (k.vel > 0) k.vel = 0; }
      k.group.position.y = k.off;
      if (!k.section || !k.marker || !k.halo) continue;
      k.flash = Math.max(0, k.flash - dt * 3);
      k.lit = damp(k.lit, k.load ? 0.2 : 0, 10, dt);
      const breath = Math.sin(t * 2.2 + k.x);
      k.cap.material.emissiveIntensity = k.flash * 0.9 + k.lit + night * (k.opened ? 0.7 : 1) + (k.opened ? 0 : 0.05 + 0.05 * breath);
      k.marker.visible = !k.opened && !k.broken;
      k.marker.position.y = TOP_Y + 0.5 + Math.sin(t * 2.4 + k.x * 0.7) * 0.07;
      k.marker.rotation.y = t * 1.6;
      k.halo.material.opacity = k.broken ? 0 : k.opened ? 0.22 : 0.42 + 0.14 * breath;
    }
  }

  return {
    keys, light, deskMat, glowing, drawLegend, legendCanvas, ripple, ring, update,
    /** The key at a position on the board; every code in LAYOUT but Esc has one. */
    key(code: string) {
      const k = byCode.get(code);
      if (!k) throw new Error(`No key called "${code}"`);
      return k;
    },
    of: (id: Section["id"]) => keys.find((k) => k.section?.id === id) ?? keys[0],
    /** The visitor's own keyboard taps the matching giant key, and light spreads from under it. */
    tap(code: string) {
      const k = byCode.get(code);
      if (!k || k.broken) return;
      k.vel -= 1.5;
      ring(k.x, k.z, k.tint, 0.75, { speed: 7, reach: 2.6 });
    },
    /** After dark the coloured keys are lit from inside. */
    setNight(v: number) { night = v; },
    redraw: () => redraw.forEach((draw) => draw()),
  };
}
export type Board = ReturnType<typeof createBoard>;
