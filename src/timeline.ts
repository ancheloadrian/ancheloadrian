/**
 * One scroll timeline for the story (landing screen + process section). It
 * measures the hero and the process spacers (data-segment) and turns the
 * native scroll position into progress:
 *
 *   intro    0 → 1  while the landing screen scrolls away (Thock jumps to the laptop)
 *   hold     0 → 1  the settled workspace, before the first screen change
 *   chapter  0 → 4  continuous: 1.5 means halfway through chapter two
 *
 * Everything is a pure function of scroll position, so stopping holds the
 * pose, fast scrolling lands in the right state and scrolling up reverses it.
 */

import { tokens } from "./generated/tokens";

/** Thock leaves the headline when this fraction of the landing screen has scrolled away.
    Until then the 3D layer scrolls with the page (see `lead`), so he can't slip on the letters. */
export const TAKEOFF = 0.16;

/** The walkthrough stacks (laptop on top, copy under it) on phones and tablets held upright.
    The same condition is written out in src/app/globals.css; keep the two in step. */
export const STACKED_QUERY = `(max-width: ${tokens.stackedBreakpoint}) and (orientation: portrait)`;

export type Box = { x: number; y: number; w: number; h: number };

export type Layout = {
  vw: number;
  vh: number;
  /** True in the stacked walkthrough layout (STACKED_QUERY): the scene frames a close-up there. */
  compact: boolean;
  heroH: number;
  /** How far (px) the 3D layer travels with the page before it pins: TAKEOFF × heroH.
      Published to CSS as --lead on [data-story]; the sticky layer uses it as a negative top. */
  lead: number;
  /** Document-space top of the story (the 3D layer's origin while it travels with the page). */
  storyTop: number;
  segments: Record<string, { top: number; height: number }>;
  /** Document-space boxes of the landing slots (head, floating props). */
  slots: Record<string, Box>;
  /** The workspace panel: its box inside the pinned process view, and where that view pins. */
  panel: Box | null;
  /** The panel's corner radius in px, read from its CSS (the scene clips itself to the same shape). */
  panelRadius: number;
  processTop: number;
  processEnd: number;
  ready: boolean;
};

export type Timeline = {
  scrollY: number;
  intro: number;
  hold: number;
  chapter: number;
  active: number;
  screenChapter: number;
  screenStep: number;
};

export const CHAPTER_IDS = ["design", "frontend", "backend", "delivery"] as const;
const STEP_STARTS = [0, 0.24, 0.48, 0.72];

const layout: Layout = {
  vw: 1, vh: 1, compact: false, heroH: 1, lead: 0, storyTop: 0, segments: {}, slots: {}, panel: null, panelRadius: 36, processTop: 0, processEnd: 0, ready: false,
};

const timeline: Timeline = { scrollY: -1, intro: 0, hold: 0, chapter: 0, active: 0, screenChapter: -1, screenStep: 0 };

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function docBox(el: Element): Box {
  const r = el.getBoundingClientRect();
  return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
}

export function measure() {
  layout.vw = window.innerWidth;
  layout.vh = window.innerHeight;
  layout.compact = window.matchMedia(STACKED_QUERY).matches;
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  layout.heroH = hero ? hero.offsetHeight : layout.vh;
  const story = document.querySelector<HTMLElement>("[data-story]");
  const lead = Math.round(TAKEOFF * layout.heroH);
  if (story) {
    // Set before measuring: it changes the sticky layer's height, not the flow.
    if (lead !== layout.lead) story.style.setProperty("--lead", `${lead}px`);
    layout.storyTop = docBox(story).y;
  }
  layout.lead = lead;

  const segments: Layout["segments"] = {};
  document.querySelectorAll<HTMLElement>("[data-segment]").forEach((el) => {
    const b = docBox(el);
    segments[el.dataset.segment!] = { top: b.y, height: b.h };
  });
  layout.segments = segments;

  const slots: Layout["slots"] = {};
  document.querySelectorAll<HTMLElement>("[data-slot]").forEach((el) => {
    slots[el.dataset.slot!] = docBox(el);
  });
  layout.slots = slots;

  const process = document.querySelector<HTMLElement>("[data-process]");
  const sticky = document.querySelector<HTMLElement>("[data-process-sticky]");
  const panel = document.querySelector<HTMLElement>("[data-panel]");
  if (process && sticky && panel) {
    const p = docBox(process);
    const s = docBox(sticky);
    const b = docBox(panel);
    layout.processTop = p.y;
    layout.processEnd = p.y + p.h - s.h;
    // The panel's box relative to the pinned view (top of the viewport when pinned).
    layout.panel = { x: b.x, y: b.y - s.y, w: b.w, h: b.h };
    layout.panelRadius = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 0;
  } else {
    layout.panel = null;
  }
  layout.ready = true;
  compute(true);
}

/** Where the panel is on screen at a given scroll position (sticky behaviour). */
export function panelOnScreen(y: number, out: Box): Box | null {
  const p = layout.panel;
  if (!p) return null;
  const before = layout.processTop - y; // > 0 while the section is still below the top
  const after = layout.processEnd - y;  // < 0 once the section starts to leave
  const top = before > 0 ? before : after < 0 ? after : 0;
  out.x = p.x; out.y = top + p.y; out.w = p.w; out.h = p.h;
  return out;
}

function compute(force = false) {
  const y = window.scrollY;
  if (!force && y === timeline.scrollY) return false;
  timeline.scrollY = y;
  timeline.intro = clamp01(y / Math.max(1, layout.heroH));
  const hold = layout.segments.hold;
  timeline.hold = hold && hold.height > 0 ? clamp01((y - hold.top) / hold.height) : 0;
  let chapter = 0;
  for (let i = 0; i < CHAPTER_IDS.length; i++) {
    const s = layout.segments[CHAPTER_IDS[i]];
    if (!s || s.height <= 0 || y < s.top) break;
    chapter = i + clamp01((y - s.top) / s.height);
  }
  timeline.chapter = chapter;
  const first = layout.segments[CHAPTER_IDS[0]];
  const started = !!first && first.height > 0 && y >= first.top;
  const active = Math.min(CHAPTER_IDS.length - 1, Math.floor(chapter));
  timeline.active = active;
  if (!started) {
    timeline.screenChapter = -1;
    timeline.screenStep = 0;
  } else {
    const within = chapter >= CHAPTER_IDS.length ? 1 : chapter - active;
    let step = 0;
    for (let i = 0; i < STEP_STARTS.length; i++) if (within >= STEP_STARTS[i]) step = i;
    timeline.screenChapter = active;
    timeline.screenStep = step;
  }
  return true;
}

type Listener = () => void;
const listeners = new Set<Listener>();
let started = false;
let frame = 0;

/** Once a frame, for as long as somebody listens: the main page stays in memory behind /keyboard. */
function loop() {
  frame = listeners.size ? requestAnimationFrame(loop) : 0;
  syncTimeline();
}

/** Bring the timeline up to date with the scroll position now. The 3D stage calls this at the
    start of its own frame, so it never draws from last frame's values. */
export function syncTimeline() {
  if (compute()) listeners.forEach((l) => l());
}

function start() {
  if (started) return;
  started = true;
  measure();
  const remeasure = () => {
    measure();
    listeners.forEach((l) => l());
  };
  window.addEventListener("resize", remeasure);
  window.addEventListener("load", remeasure);
  document.fonts?.ready.then(remeasure).catch(() => {});
  if ("ResizeObserver" in window) new ResizeObserver(remeasure).observe(document.body);
}

export function subscribe(listener: Listener) {
  start();
  listeners.add(listener);
  if (!frame) frame = requestAnimationFrame(loop);
  return () => {
    listeners.delete(listener);
  };
}

export const getTimeline = (): Readonly<Timeline> => timeline;
export const getLayout = (): Readonly<Layout> => layout;

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Scroll to the start of a chapter (a little past it, so its first screen shows). */
export function scrollToChapter(index: number) {
  const seg = layout.segments[CHAPTER_IDS[index]];
  if (!seg) return;
  window.scrollTo({ top: seg.top + seg.height * 0.03, behavior: reduceMotion() ? "instant" : "smooth" });
}

/** Scroll to a section. Say "instant", not "auto": auto means whatever the CSS says, and the page
    scrolls smoothly. `arriving`: the page has just loaded at this address. */
export function scrollToId(id: string, arriving = false) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = id === "top" ? 0 : el.getBoundingClientRect().top + window.scrollY;
  const target = id === "process" ? (layout.segments.hold?.top ?? top) : top;
  // long jumps (across the whole story) land at once instead of fast-forwarding it
  const far = Math.abs(target - window.scrollY) > window.innerHeight * 2.5;
  window.scrollTo({ top: target, behavior: arriving || far || reduceMotion() ? "instant" : "smooth" });
}
