import * as THREE from "three";
import { video } from "./content";
import { Thock, thockMaterials } from "./scene/thock";
import { softShadowTexture } from "./scene/macbook";
import { LIME, makePlane, makeUICard, plastic, slab } from "./scene/props";
import { addStudio, setupRenderer } from "./scene/lighting";
import { tokens } from "./generated/tokens";

/* The demo film in the Visuals section: four short shots with Thock, cut to the list in
   content.ts (video.film.shots). It plays on the dev-only page /dev/film, and `npm run film`
   steps it frame by frame into public/video/. Nothing here ships with the page: the site only
   loads the finished MP4.

   Each shot is a flat background, two lines of large type (HTML) and a transparent WebGL
   layer in front of the letters, so Thock can fly over them. */

export const FILM = { width: 1280, height: 720, fps: 30, length: video.film.length } as const;

/** The frames saved beside the film: the poster, and one small one per shot for the timeline. The
    small ones leave the titles out: those have a track of their own right under them. */
const stills = [
  { name: "poster", at: video.film.posterAt, width: 1280, titles: true },
  ...video.film.shots.map((s, i) => {
    const end = video.film.shots[i + 1]?.start ?? video.film.length;
    return { name: s.id, at: s.start + (end - s.start) * 0.74, width: 256, titles: false };
  }),
];

const C = tokens.color.page;
const { width: W, height: H } = FILM;
const HALF_H = 16 * Math.tan((7.5 * Math.PI) / 180); // half the frame's height in world units at z = 0
const TAU = Math.PI * 2;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const span = (a: number, b: number, v: number) => clamp01((v - a) / (b - a));
const smooth = (a: number, b: number, v: number) => {
  const t = span(a, b, v);
  return t * t * (3 - 2 * t);
};
const outCubic = (t: number) => 1 - (1 - t) ** 3;

type ShotId = (typeof video.film.shots)[number]["id"];
type Shot = {
  /** The background and the type on it. */
  bg: string;
  ink: string;
  rings?: string;
  /** Where the two lines sit (px), and when each comes in (seconds into the shot). */
  text: { left: number; top: number; size: number; at: readonly [number, number] };
  group: THREE.Group;
  /** Called for every frame of the shot: seconds into it, and since the last frame. */
  play(t: number, dt: number): void;
};

/** Builds the film inside `root` (sized W × H). `step(i)` draws frame i. Frames must be stepped in
    order, because Thock's squash and stretch run on springs; `draw: false` only moves things on. */
export async function createFilm(root: HTMLElement) {
  await document.fonts.load(`800 100px ${getComputedStyle(root).fontFamily}`).catch(() => {});
  await document.fonts.ready;
  root.replaceChildren();
  Object.assign(root.style, { position: "relative", width: `${W}px`, height: `${H}px`, overflow: "hidden" });

  /* ------------------------------------------------------------ the 3D layer */
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  setupRenderer(renderer);
  const scene = new THREE.Scene();
  const { env } = addStudio(renderer, scene);
  const camera = new THREE.PerspectiveCamera(15, W / H, 0.1, 100);
  const materials = thockMaterials(env);
  const cast: Thock[] = [];
  const ink = plastic(C.ink, 0.5, 0.25), white = plastic("#fbfbf8", 0.45, 0.3), lime = plastic(LIME, 0.36, 0.4);

  const shadowMap = softShadowTexture("round");
  /** Thock on a stand tipped a little toward the camera, with a soft shadow under him. */
  const actor = (scale: number, x: number, y: number) => {
    const stand = new THREE.Group();
    stand.position.set(x, y, 0);
    stand.rotation.x = 0.16;
    const th = new Thock(env, materials);
    cast.push(th);
    th.root.scale.setScalar(scale);
    const shade = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72 * scale, 0.5 * scale),
      new THREE.MeshBasicMaterial({ color: 0x1b1b19, alphaMap: shadowMap, transparent: true, opacity: 0.3, depthWrite: false }),
    );
    shade.rotation.x = -Math.PI / 2;
    shade.position.set(0, -0.01, 0.05 * scale);
    stand.add(shade, th.root);
    return { stand, th, shade };
  };

  /* ------------------------------------------------------------ the shots */
  const shots = {} as Record<ShotId, Shot>;

  // 1. "You have a product.": a product card drops onto his helmet and he balances it
  {
    const group = new THREE.Group();
    const a = actor(3.6, 2.04, -1.6);
    a.th.root.rotation.y = -0.22;
    const card = makeUICard();
    card.scale.setScalar(0.96);
    group.add(a.stand, card);
    const crown = new THREE.Vector3(), LAND = 0.46;
    let landed = false;
    shots.product = {
      bg: C.paper, ink: C.ink, rings: C.line, group,
      text: { left: 72, top: 232, size: 132, at: [0.04, LAND] },
      play(t, dt) {
        if (t < dt) landed = false;
        if (t >= LAND && !landed) { landed = true; a.th.kick(-7); }
        if (landed && t > LAND + 0.12 && t < LAND + 0.2) a.th.cheer();
        a.th.lookAt2D(t < LAND + 0.1 ? 0.1 : 0.05, t < LAND + 0.1 ? 1 : 0.05);
        a.th.update(dt, t, false);
        a.stand.updateMatrixWorld(true);
        a.th.crown(crown);
        const rest = crown.y + 0.64;
        const fall = landed ? 0 : 4.4 * (1 - (t / LAND) ** 2);
        const u = Math.max(0, t - LAND), wobble = landed ? Math.exp(-u * 3.4) * Math.sin(u * 13) * 0.2 : 0.12;
        card.position.set(crown.x + wobble * 0.3, rest + fall, crown.z + 0.05);
        card.rotation.set(-0.04, -0.2, wobble);
      },
    };
  }

  // 2 and 4. "Nobody gets it yet." / "Now they do.": the same three, first lost, then cheering
  {
    const group = new THREE.Group();
    const three = [-2.05, 0, 2.05].map((x, i) => actor(3.15, x, i === 1 ? -1.95 : -1.84));
    three.forEach((a) => group.add(a.stand));
    shots.crowd = {
      bg: C.graphite, ink: C.paper, group,
      text: { left: 0, top: 44, size: 118, at: [0.06, 0.2] },
      play(t, dt) {
        if (t < dt) group.add(...three.map((a) => a.stand)); // back from the last shot, on a loop
        three.forEach(({ stand, th }, i) => {
          th.puzzled = 1;
          // up at the words, then at each other, then at whoever is watching
          const side = [1, t < 1.05 ? -1 : 1, -1][i];
          const up = 1 - smooth(0.62, 0.74, t), at = smooth(1.36, 1.46, t);
          th.lookAt2D((1 - up) * (1 - at) * side, up * 0.95 - (1 - up) * (1 - at) * 0.1);
          th.root.rotation.y = (1 - up) * (1 - at) * side * 0.3;
          stand.rotation.z = -[0.09, -0.07, 0.08][i] * smooth(0.62, 0.8, t) * (1 - at * 0.4);
          th.update(dt, t + i * 0.7, false);
        });
      },
    };
    const bits = confetti([lime, ink, white, materials.red]);
    const cheerGroup = new THREE.Group();
    cheerGroup.add(bits.group);
    let beat = -1;
    shots.cheer = {
      bg: C.paper, ink: C.ink, rings: C.line, group: cheerGroup,
      text: { left: 0, top: 44, size: 118, at: [0.04, 0.18] },
      play(t, dt) {
        if (t < dt) { beat = -1; cheerGroup.add(...three.map((a) => a.stand)); }
        const b = Math.floor(t / 0.24);
        three.forEach(({ stand, th, shade }, i) => {
          th.puzzled = 0;
          th.root.rotation.y = 0;
          stand.rotation.z = Math.sin(t * 9 + i * 2) * 0.05;
          th.lookAt2D(0, 0.15);
          if (b !== beat && b % 3 === i) { th.cheer(); th.hop(); }
          th.update(dt, t + i * 0.7, false);
          (shade.material as THREE.MeshBasicMaterial).opacity = 0.26;
        });
        beat = b;
        bits.play(t);
      },
    };
  }

  // 3. "Add a shot you can't film.": he rides a paper plane over the words
  {
    const group = new THREE.Group();
    const ride = new THREE.Group(); // place and heading
    const roll = new THREE.Group(); // about a line through his middle, so a full roll stays in frame
    const LOW = 0.72;
    const plane = makePlane();
    plane.scale.setScalar(1.5);
    plane.position.y = -LOW;
    const th = new Thock(env, materials);
    cast.push(th);
    th.root.scale.setScalar(2.35);
    th.root.position.set(-0.22, 0.2 - LOW, 0);
    th.root.rotation.y = 0.9; // eyes on where he is going, face to the camera
    roll.add(plane, th.root);
    ride.add(roll);
    group.add(ride);
    const clouds = ([[-3.4, -1.75, -1.4, 0.95, 0.9], [3.75, 1.38, -2.2, 0.8, 0.2], [0.5, -2.05, 3.2, 1.05, 1.5], [5.4, -1.45, -1.8, 1.05, 0.75], [8.4, 0.2, -2.4, 0.7, 0.8]] as const).map(
      ([x, y, z, s, v]) => {
        const c = cloud(white, ink);
        c.scale.setScalar(s);
        group.add(c);
        return { c, x, y, z, v };
      },
    );
    let cheers = 0;
    shots.plane = {
      bg: C.lime, ink: C.ink, group,
      text: { left: 72, top: 62, size: 116, at: [0.04, 0.16] },
      play(t, dt) {
        if (t < dt) cheers = 0;
        if (t > cheers * 0.85 + 0.2) { cheers++; th.cheer(); }
        th.lookAt2D(0.3, 0);
        th.update(dt, t, false);
        const come = outCubic(span(0, 1.0, t)), go = span(2.0, 2.82, t) ** 2;
        ride.position.set(-6.2 + 7.6 * come + 6.6 * go, LOW - 0.98 + 0.32 * Math.sin(t * 2.6 + 0.4) + 1.1 * go, 1.2);
        ride.rotation.set(0.24, -0.42, 0.06 + 0.12 * Math.cos(t * 2.6 + 0.4) + 0.2 * go);
        roll.rotation.x = TAU * smooth(1.02, 1.82, t);
        for (const { c, x, y, z, v } of clouds) c.position.set(x - (t * 2.2 + 0.4) * v, y, z);
      },
    };
  }
  scene.add(...new Set(Object.values(shots).map((s) => s.group)));

  /* ------------------------------------------------------------ the type */
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, css: Partial<CSSStyleDeclaration>, parent: HTMLElement) => {
    const e = document.createElement(tag);
    Object.assign(e.style, css);
    parent.append(e);
    return e;
  };
  const rings = [420, 700, 1000, 1340].map((d) =>
    el("i", { position: "absolute", left: `${W * 0.62 - d / 2}px`, top: `${H * 0.52 - d / 2}px`, width: `${d}px`, height: `${d}px`, border: "2px dashed", borderRadius: "50%" }, root),
  );
  const lines = video.film.shots.map((s) => {
    const { text, ink: color } = shots[s.id];
    const centred = text.left === 0;
    const box = el("div", {
      position: "absolute", left: `${text.left}px`, right: "0", top: `${text.top}px`, color, textAlign: centred ? "center" : "left",
      fontSize: `${text.size}px`, fontWeight: "800", letterSpacing: "-0.052em", lineHeight: "0.92", textTransform: "uppercase", whiteSpace: "nowrap",
    }, root);
    // a centred title is one line, the others are two; either way the parts come in one after the other
    return s.title.map((words, k) => {
      const mask = el("div", { overflow: "hidden", paddingBottom: "0.05em", marginBottom: "-0.05em", display: centred ? "inline-block" : "block", verticalAlign: "top", marginLeft: centred && k ? "0.24em" : "0" }, box);
      const word = el("span", { display: "block" }, mask);
      word.textContent = words;
      return { box, word };
    });
  });
  root.append(canvas); // in front of the letters
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });

  /* ------------------------------------------------------------ playing it */
  let shown = -1;
  function step(i: number, draw = true) {
    const t = Math.min(i / FILM.fps, FILM.length - 1e-6);
    const at = video.film.shots.findLastIndex((s) => t >= s.start - 1e-6);
    const cue = video.film.shots[at], shot = shots[cue.id];
    const local = t - cue.start, end = video.film.shots[at + 1]?.start ?? FILM.length;
    if (at !== shown) {
      shown = at;
      root.style.background = shot.bg;
      for (const s of Object.values(shots)) s.group.visible = s === shot;
      rings.forEach((r) => { r.style.display = shot.rings ? "" : "none"; r.style.borderColor = shot.rings ?? ""; });
      lines.forEach((l, k) => (l[0].box.style.display = k === at ? "" : "none"));
    }
    shot.play(local, 1 / FILM.fps);
    lines[at].forEach(({ word }, k) => {
      const p = outCubic(span(shot.text.at[k], shot.text.at[k] + 0.34, local));
      word.style.transform = `translateY(${(1 - p) * 108}%)`;
    });
    // a slow push in, the same in every shot
    const push = local / (end - cue.start);
    camera.position.set(0, 0, 16 - 0.7 * push);
    if (!draw) return;
    for (const th of cast) th.fadeLegends(camera.position);
    renderer.render(scene, camera);
  }
  /** Shows or hides the titles in the frame that is up. */
  const titles = (on: boolean) => lines.forEach((l) => (l[0].box.style.visibility = on ? "" : "hidden"));
  const dispose = () => renderer.dispose();
  return { ...FILM, stills, step, titles, dispose };
}

/** A cloud cut from one outline (three bumps on a flat base), white face and ink rim. */
export function cloud(face: THREE.Material, side: THREE.Material) {
  const bumps = [[-0.72, 0.36, 0.36], [-0.02, 0.56, 0.56], [0.78, 0.4, 0.4]] as const; // x, y, r
  const meet = (a: (typeof bumps)[number], b: (typeof bumps)[number]) => {
    // the upper of the two points where circles a and b cross
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    const k = (a[2] ** 2 - b[2] ** 2 + d * d) / (2 * d), h = Math.sqrt(a[2] ** 2 - k * k);
    return [a[0] + (dx * k) / d - (dy * h) / d, a[1] + (dy * k) / d + (dx * h) / d] as const;
  };
  const angle = (c: (typeof bumps)[number], p: readonly [number, number]) => Math.atan2(p[1] - c[1], p[0] - c[0]);
  const [l, m, r] = bumps, lm = meet(l, m), mr = meet(m, r);
  const s = new THREE.Shape();
  s.moveTo(l[0], 0);
  s.lineTo(r[0], 0);
  s.absarc(r[0], r[1], r[2], -Math.PI / 2, angle(r, mr), false);
  s.absarc(m[0], m[1], m[2], angle(m, mr), angle(m, lm), false);
  s.absarc(l[0], l[1], l[2], angle(l, lm), 1.5 * Math.PI, false);
  return slab(s, 0.3, 0.07, face, side);
}

/** Paper bits that burst from below the frame and flutter down. */
function confetti(colours: THREE.Material[]) {
  const group = new THREE.Group();
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const geo = new THREE.BoxGeometry(0.16, 0.1, 0.015);
  const bits = Array.from({ length: 64 }, (_, i) => {
    const m = new THREE.Mesh(geo, colours[i % colours.length]);
    m.scale.setScalar(0.7 + rnd() * 0.8);
    group.add(m);
    return { m, x: (rnd() - 0.5) * 7.4, vx: (rnd() - 0.5) * 1.2, vy: 4.6 + rnd() * 3.2, z: -1.6 + rnd() * 3, at: rnd() * 0.35, a: rnd() * TAU, w: 3 + rnd() * 7 };
  });
  return {
    group,
    play(t: number) {
      for (const b of bits) {
        const u = Math.max(0, t - b.at);
        // up fast, then drag takes over and they sink slowly
        const y = -HALF_H - 0.4 + b.vy * (1 - Math.exp(-u * 1.9)) * 0.86 - 0.62 * u * u * 0.8;
        b.m.position.set(b.x + b.vx * u + Math.sin(u * 3 + b.a) * 0.12, y, b.z);
        b.m.rotation.set(b.a + b.w * u, b.w * 0.7 * u, b.a);
      }
    },
  };
}
