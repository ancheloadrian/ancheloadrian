import { sound } from "./sound";
import type { SectionId } from "./sections";
import { clamp, lerp, rand } from "./world/util";

/* Thock follows the reader. Each section opens with a picture of him. Scroll on, and he hops out of it and
   waits at the part being read: on a role in the timeline, on a project's card, in the skills bar, on the
   line at the foot of the page. He only ever stands on ledges that the layout keeps clear for him, so he
   never covers a word, and he sits still while there is reading to do. He is drawn from one sheet of
   poses. With reduced motion he stays in his picture. */

/** The pictures at the head of each section, in public/keyboard/: their size at twice what is shown, and
    Thock in them (his feet across and down, and his height) as shares of the picture. Each has a twin
    without him, for when he is out. */
export const SCENES: Record<SectionId, readonly [w: number, h: number, feetX: number, feetY: number, tall: number]> = {
  about: [880, 519, 0.5342, 0.4446, 0.2255],
  experience: [560, 488, 0.7153, 0.3242, 0.244],
  projects: [560, 380, 0.2905, 0.4734, 0.2226],
  skills: [560, 517, 0.4883, 0.637, 0.2247],
  education: [560, 359, 0.4729, 0.4546, 0.2233],
  resume: [560, 559, 0.4792, 0.6724, 0.2254],
  contact: [560, 469, 0.3575, 0.5701, 0.2224],
};
export const sceneSrc = (id: SectionId, away = false) => `/keyboard/${id}${away ? "-away" : ""}.webp`;

/** His poses, in the order they are on the sheet: 6 across, 3 down. R and L: the way he looks. */
const SHEET = "/keyboard/thock.webp";
const POSES = ["idleR", "blinkR", "readR", "idleL", "blinkL", "readL", "crouch", "up", "apex", "fall", "land", "slam", "tuck", "wave1", "wave2", "cheer", "plane"] as const;
type PoseName = (typeof POSES)[number];
const cell = (name: PoseName) => {
  const i = POSES.indexOf(name);
  return `${((i % 6) / 5) * 100}% ${(Math.floor(i / 6) / 2) * 100}%`;
};

/** Where he can be: in the picture, or on a ledge (see Ledge in ui/pages.tsx). */
export type LedgeKind = "node" | "key" | "card" | "sheet" | "bar" | "line";
type Spot = { kind: "scene" | LedgeKind; stand: HTMLElement };
type Place = { x: number; y: number; k: number };
type Trip = { spot?: number; slam?: boolean; done?: () => void };
type Flight = Trip & { to: Place; a: Place; b: Place; drop: boolean; x: number; y: number; k: number; t: number; last: number; wind: number; dur: number; arc: number };

let sheet: HTMLImageElement | null = null;
/** Fetches his sheet and the pictures ahead of the first section, so they are there when its page opens. */
export function preload(ids: ReadonlyArray<SectionId>) {
  sheet ??= Object.assign(new Image(), { src: SHEET });
  for (const id of ids) new Image().src = sceneSrc(id);
}
const loaded = (img: HTMLImageElement | null) => !!img?.complete && img.naturalWidth > 0;

export type Companion = ReturnType<typeof createCompanion>;

/** `page`: the section's content, inside `scroller`. Call `leave` when it goes. */
export function createCompanion(page: HTMLElement, scroller: HTMLElement, id: SectionId) {
  const figure = page.querySelector<HTMLElement>("[data-scene]");
  const [w, h, feetX, feetY, tall] = SCENES[id];
  preload([]);

  // the picture's twin without him; until it is here he stays where he is
  const away = Object.assign(new Image(), { className: "away", alt: "", decoding: "async", width: w / 2, height: h / 2 });
  away.addEventListener("load", () => figure?.append(away), { once: true });
  away.src = sceneSrc(id, true);
  const ready = () => alive && !!figure && loaded(sheet) && loaded(away);

  /** His anchor is a point at his feet; the body squashes; the face is the drawing. */
  const make = (tag: string, cls: string) => Object.assign(document.createElement(tag), { className: cls });
  const el = make("div", "kb-thk"), shade = make("i", "kb-thk-shade"), body = make("i", "kb-thk-body"), face = make("i", "kb-thk-face");
  el.setAttribute("aria-hidden", "true"); el.hidden = true;
  body.append(face); el.append(shade, body); page.append(el);
  let pose: PoseName = "idleR";
  const show = (name: PoseName) => { pose = name; face.style.backgroundPosition = cell(name); };

  const spots: Spot[] = figure ? [{ kind: "scene", stand: figure }] : [];
  page.querySelectorAll<HTMLElement>("[data-ledge]").forEach((ledge) => {
    const stand = make("i", "kb-stand");
    ledge.append(stand);
    spots.push({ kind: ledge.dataset.ledge as LedgeKind, stand });
  });

  let alive = true, at = 0, want = 0, busy = false, side: "L" | "R" = "R";
  let flight: Flight | null = null, perch: Place | null = null;
  let raf = 0, settle = 0;
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const timer = window.setTimeout(() => { timers.delete(timer); if (alive) fn(); }, ms);
    timers.add(timer);
  };
  const hush = () => { timers.forEach((t) => window.clearTimeout(t)); timers.clear(); };
  const height = () => parseFloat(getComputedStyle(page).getPropertyValue("--th")) || 52;

  /* ------------------------------------------------------------ where he is, and where he should be */
  /** Measured from the page's own top left corner, so that he scrolls with it. */
  const origin = () => page.getBoundingClientRect();
  function spotAt(i: number): Place {
    const r = spots[i].stand.getBoundingClientRect(), o = origin();
    return i === 0
      ? { x: r.left + r.width * feetX - o.left, y: r.top + r.height * feetY - o.top, k: (r.width * tall) / height() }
      : { x: r.left - o.left, y: r.top - o.top, k: 1 };
  }
  function choose() {
    if (!ready() || busy || !figure) return;
    const sc = scroller.getBoundingClientRect(), fig = figure.getBoundingClientRect();
    const seen = clamp((Math.min(fig.bottom, sc.bottom) - Math.max(fig.top, sc.top)) / fig.height, 0, 1); // how much of his picture shows
    const reading = sc.top + sc.height * 0.62, foot = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 130;
    let best = 0;
    spots.forEach(({ kind, stand }, i) => {
      if (!i) return;
      const y = stand.getBoundingClientRect().top;
      if (kind === "line" ? foot && y < sc.bottom - 30 : kind === "bar" || y < reading) best = i; // the bar is always on screen
    });
    if (seen > 0.55 && scroller.scrollTop < 260) best = 0; // his picture is still in full view: no need to go anywhere
    want = best;
    if (!flight && want !== at) go(want);
  }
  const soon = (ms: number) => { window.clearTimeout(settle); settle = window.setTimeout(choose, ms); };
  const onScroll = () => soon(110), onResize = () => { if (!flight) soon(160); };
  scroller.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);

  /* ------------------------------------------------------------ hopping */
  const put = (p: Place) => { el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${p.k.toFixed(3)})`; };
  const go = (i: number) => fly(spotAt(i), { spot: i });
  /** To a spot, or to any place on the page. `slam`: up, over, and straight down. */
  function fly(to: Place, o: Trip) {
    hush(); cancelAnimationFrame(raf);
    const from = flight ?? perch ?? spotAt(at);
    flight = null; perch = null;
    const sc = scroller.getBoundingClientRect(), top = sc.top - origin().top, bottom = top + sc.height; // the part of the page on screen
    const seen = (p: Place) => p.y > top - 10 && p.y < bottom + 40;
    if (figure && !("out" in figure.dataset)) { delete figure.dataset.back; figure.dataset.been = figure.dataset.out = ""; el.hidden = false; }
    page.append(el);
    delete el.dataset.landed; delete el.dataset.hop;
    put(from);
    if (!seen(from) && !seen(to)) { arrive(to, o); return; }
    // too far away to have hopped from: he drops in from above instead
    const far = !seen(from) || Math.abs(to.y - from.y) > sc.height * 1.1;
    const a = far ? { x: to.x, y: Math.max(top - 70, to.y - 420), k: to.k } : { x: from.x, y: from.y, k: from.k };
    const b = seen(to) ? to : { x: to.x, y: clamp(to.y, top - 120, bottom + 120), k: to.k };
    const drop = far && !o.slam, dx = b.x - a.x, dist = Math.hypot(dx, b.y - a.y), th = height();
    if (Math.abs(dx) > 4) side = dx < 0 ? "L" : "R";
    flight = {
      ...o, to, a, b, drop, ...a, t: 0, last: performance.now(), wind: drop || o.slam ? 0 : 90,
      dur: o.slam ? clamp(330 + dist * 0.35, 380, 620) : drop ? 440 : clamp(330 + dist * 0.5, 420, 780),
      arc: drop ? 0 : clamp(th * 0.9 + Math.abs(dx) * 0.16, th, th * 2.6),
    };
    if (flight.wind) show("crouch");
    el.dataset.fly = "";
    raf = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    const f = flight;
    if (!alive || !f) return;
    const flip = side === "L" ? -1 : 1;
    f.t += clamp(now - f.last, 0, 40); f.last = now;
    raf = requestAnimationFrame(tick);
    if (f.t < f.wind) { body.style.transform = `scaleX(${flip})`; return; }
    const u = clamp((f.t - f.wind) / f.dur, 0, 1);
    f.k = lerp(f.a.k, f.b.k, u);
    if (f.slam) {
      const up = 0.62;
      if (u < up) {
        const v = u / up, turn = clamp((v - 0.45) / 0.55, 0, 1) * 360 * flip;
        f.x = lerp(f.a.x, f.b.x, v); f.y = lerp(f.a.y, f.b.y - f.arc, 1 - (1 - v) * (1 - v));
        show(turn ? "tuck" : "up"); body.style.transform = turn ? `rotate(${turn.toFixed(0)}deg)` : `scaleX(${flip})`;
      } else { const v = (u - up) / (1 - up); f.x = f.b.x; f.y = f.b.y - f.arc * (1 - v * v); show("slam"); body.style.transform = ""; }
    } else {
      f.x = f.drop ? f.b.x : lerp(f.a.x, f.b.x, u);
      f.y = lerp(f.a.y, f.b.y, f.drop ? u * u : u) - f.arc * 4 * u * (1 - u);
      show(f.drop ? "fall" : u < 0.3 ? "up" : u < 0.58 ? "apex" : "fall"); body.style.transform = `scaleX(${flip})`;
    }
    put(f);
    if (u >= 1) { cancelAnimationFrame(raf); arrive(f.to, f); }
  }
  function arrive(to: Place, { spot, done }: Trip) {
    flight = null;
    delete el.dataset.fly;
    body.style.transform = "";
    if (spot === undefined) { perch = to; put(to); done?.(); return; }
    at = spot;
    const again = (ms: number) => later(() => { if (!flight && !busy && want !== at) go(want); }, ms);
    if (at === 0 && figure) { // home: the picture has him again
      el.hidden = true; delete figure.dataset.out; figure.dataset.back = "";
      later(() => { delete figure.dataset.back; }, 420);
      if (want !== at) again(60);
      return;
    }
    // hand him over to the ledge itself: from here the browser keeps him in place through scrolling and resizing
    spots[at].stand.append(el); el.style.transform = "";
    show("land"); void el.offsetWidth; el.dataset.landed = "";
    if (want !== at) again(130); else later(settleIn, 150);
  }

  /* ------------------------------------------------------------ standing about */
  /** He looks toward the words: they are to his right on the timeline and to his left everywhere else. */
  function settleIn() {
    side = spots[at].kind === "node" ? "R" : "L";
    show(`read${side}`);
    if (spots[at].kind === "line") later(() => wave(0), 350); else later(idle, rand(2200, 3800));
  }
  function idle() {
    if (flight) return;
    const reading = pose.startsWith("read");
    if (!reading && Math.random() < 0.45) { show(`blink${side}`); later(() => { show(`idle${side}`); later(idle, rand(1600, 3200)); }, 120); return; }
    show(`${reading ? "idle" : "read"}${side}`);
    later(idle, rand(2200, 5200));
  }
  function wave(n: number) {
    if (flight) return;
    if (n === 9) { show(`idle${side}`); later(idle, 2600); return; }
    show(n % 2 ? "wave2" : "wave1");
    later(() => wave(n + 1), 120);
  }
  function cheer(ms: number) {
    if (flight || at === 0) return;
    hush(); show("cheer");
    delete el.dataset.hop; void el.offsetWidth; el.dataset.hop = "";
    later(() => { delete el.dataset.hop; show(`idle${side}`); later(idle, 2400); }, ms);
  }
  face.addEventListener("click", () => { if (!flight && !busy) { sound.jump(); cheer(620); } });

  return {
    /** Skills: he jumps on the keycap that was pressed, then goes back to his bar. */
    press(cap: HTMLElement) {
      const bar = spots.findIndex((s) => s.kind === "bar"), r = cap.getBoundingClientRect(), o = origin(), sc = scroller.getBoundingClientRect();
      if (!ready() || bar < 0 || r.top < sc.top + 20 || r.bottom > sc.bottom) return;
      busy = true; want = bar;
      fly({ x: r.left + r.width / 2 - o.left, y: r.top + 5 - o.top, k: 1 }, {
        slam: true,
        done() {
          show("land");
          cap.animate({ transform: ["translateY(8px) scale(1.03, 0.9)", "translateY(1px) scale(0.99, 1.03)", "translateY(3px)"] }, { duration: 300, easing: "cubic-bezier(0.3, 0.6, 0.35, 1)" });
          later(() => { busy = false; go(bar); }, 170);
        },
      });
    },
    /** Contact: a paper plane takes the copied text away, up to the top right with a small dip first. */
    mail(from: HTMLElement) {
      if (!ready()) return;
      const r = from.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, N = 14;
      const plane = make("i", "kb-thk-plane");
      plane.setAttribute("aria-hidden", "true");
      plane.style.backgroundPosition = cell("plane");
      scroller.append(plane);
      const x0 = r.left + r.width / 2, y0 = r.top, x1 = W + 60, y1 = Math.max(-40, y0 - H * 0.5);
      const way = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return [lerp(x0, x1, u * u * 0.4 + u * 0.6), y0 + (y1 - y0) * u * u + Math.sin(u * Math.PI * 1.15) * 26 * (1 - u)]; });
      const frames = way.map(([x, y], i) => {
        const n = way[Math.min(i + 1, N)], m = way[Math.max(i - 1, 0)], turn = (Math.atan2(n[1] - m[1], n[0] - m[0]) * 180) / Math.PI;
        return { transform: `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) rotate(${(turn + 6).toFixed(0)}deg) scale(${(0.55 + Math.min(1, i / 4) * 0.45).toFixed(2)})`, opacity: i ? 1 : 0 };
      });
      plane.animate(frames, { duration: 1150, easing: "cubic-bezier(.4,.1,.7,1)", fill: "both" }).finished.then(() => plane.remove(), () => plane.remove());
      cheer(700);
    },
    leave() {
      alive = false;
      hush(); cancelAnimationFrame(raf); window.clearTimeout(settle);
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      spots.slice(1).forEach((s) => s.stand.remove());
      el.remove(); away.remove();
      if (figure) for (const k of ["out", "been", "back"]) delete figure.dataset[k];
    },
  };
}
