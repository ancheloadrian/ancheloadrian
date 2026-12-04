"use client";

/**
 * One scroll timeline for the whole page. It measures the hero and the
 * process spacers (data-scene-beat / data-scene-segment) and turns the native
 * scroll position into story progress:
 *
 *   intro    0 → 1  while the hero scrolls away (portrait → workspace)
 *   hold     0 → 1  the settled workspace, before the first screen change
 *   chapter  0 → 4  continuous: 1.5 means halfway through chapter two
 *
 * Everything is a pure function of scroll position, so stopping holds the
 * pose, fast scrolling lands in the right state and scrolling up reverses it.
 */

export type Rect = { x: number; y: number; w: number; h: number };

export type Layout = {
  vw: number;
  vh: number;
  /** Phone layout: scene on top, copy below. */
  compact: boolean;
  heroH: number;
  segments: Record<string, { top: number; height: number }>;
  /** The hero panel at scroll 0, in viewport pixels. */
  heroPanel: { box: Rect; notchW: number; notchH: number; radius: number; stepRadius: number; fillet: number } | null;
  /** Where the copy column ends on wide screens (the scene uses the rest). */
  copyRight: number;
  ready: boolean;
};

export type Timeline = {
  scrollY: number;
  intro: number;
  hold: number;
  chapter: number;
  /** Index of the chapter whose text is showing (0 during the hold). */
  active: number;
  /** Screen state: chapter -1 is the settled screen before Design starts. */
  screenChapter: number;
  screenStep: number;
};

const CHAPTERS = ["design", "frontend", "backend", "delivery"] as const;
/** Progress within a chapter where each of its four screen states begins. */
const STEP_STARTS = [0, 0.24, 0.48, 0.72];

const layout: Layout = {
  vw: 1,
  vh: 1,
  compact: false,
  heroH: 1,
  segments: {},
  heroPanel: null,
  copyRight: 0,
  ready: false,
};

const timeline: Timeline = {
  scrollY: 0,
  intro: 0,
  hold: 0,
  chapter: 0,
  active: 0,
  screenChapter: -1,
  screenStep: 0,
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function docTop(el: Element) {
  return el.getBoundingClientRect().top + window.scrollY;
}

function px(value: string, fallback = 0) {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}

export function measure() {
  if (typeof window === "undefined") return;
  layout.vw = window.innerWidth;
  layout.vh = window.innerHeight;
  layout.compact = window.matchMedia("(max-width: 47.99rem)").matches;

  const hero = document.querySelector<HTMLElement>('[data-scene-beat="hero"]');
  layout.heroH = hero ? hero.offsetHeight : layout.vh;

  const segments: Layout["segments"] = {};
  document.querySelectorAll<HTMLElement>("[data-scene-segment]").forEach((el) => {
    segments[el.dataset.sceneSegment!] = { top: docTop(el), height: el.offsetHeight };
  });
  layout.segments = segments;

  const panel = document.querySelector<HTMLElement>("[data-hero-panel]");
  if (panel) {
    const r = panel.getBoundingClientRect();
    const cs = getComputedStyle(panel);
    const upper = panel.querySelector<HTMLElement>("[data-hero-panel-upper]");
    const lower = panel.querySelector<HTMLElement>("[data-hero-panel-lower]");
    const upperVisible = !!upper && upper.offsetWidth > 0;
    const notchW = upperVisible ? upper!.getBoundingClientRect().left - r.left : 0;
    const notchH = upperVisible && lower ? lower.getBoundingClientRect().top - r.top : 0;
    layout.heroPanel = {
      box: { x: r.left, y: r.top + window.scrollY, w: r.width, h: r.height },
      notchW,
      notchH,
      radius: px(cs.getPropertyValue("--panel-r"), 48) || px(getComputedStyle(lower ?? panel).borderTopRightRadius, 48),
      stepRadius: px(lower ? getComputedStyle(lower).borderTopLeftRadius : "", 32),
      fillet: px(cs.getPropertyValue("--panel-fillet"), 16),
    };
    // Custom properties come back unresolved; read the real radii instead.
    if (lower) {
      const lr = getComputedStyle(lower);
      layout.heroPanel.radius = px(upperVisible ? getComputedStyle(upper!).borderTopRightRadius : lr.borderTopRightRadius, 48);
      layout.heroPanel.stepRadius = px(lr.borderTopLeftRadius, 32);
    }
  } else {
    layout.heroPanel = null;
  }

  const copy = document.querySelector<HTMLElement>("[data-process-stage] .process-copy");
  layout.copyRight = copy ? copy.getBoundingClientRect().right : layout.vw * 0.42;
  layout.ready = true;
  compute(true);
}

function compute(force = false) {
  const y = window.scrollY;
  if (!force && y === timeline.scrollY) return false;
  timeline.scrollY = y;

  timeline.intro = clamp01(y / Math.max(1, layout.heroH));

  const hold = layout.segments.hold;
  timeline.hold = hold && hold.height > 0 ? clamp01((y - hold.top) / hold.height) : 0;

  // The last chapter whose segment has started, plus how far through it we are.
  let chapter = 0;
  for (let i = 0; i < CHAPTERS.length; i++) {
    const s = layout.segments[CHAPTERS[i]];
    // Missing or hidden (the static layout has no spacers).
    if (!s || s.height <= 0 || y < s.top) break;
    chapter = i + clamp01((y - s.top) / s.height);
  }
  const first = layout.segments[CHAPTERS[0]];
  timeline.chapter = chapter;

  const started = !!first && first.height > 0 && y >= first.top;
  const active = Math.min(CHAPTERS.length - 1, Math.floor(chapter));
  timeline.active = active;
  if (!started) {
    timeline.screenChapter = -1;
    timeline.screenStep = 0;
  } else {
    const within = chapter >= CHAPTERS.length ? 1 : chapter - active;
    let step = 0;
    for (let i = 0; i < STEP_STARTS.length; i++) if (within >= STEP_STARTS[i]) step = i;
    timeline.screenChapter = active;
    timeline.screenStep = step;
  }
  return true;
}

/* Subscription ------------------------------------------------------------- */

type Listener = () => void;
const listeners = new Set<Listener>();
let raf = 0;
let started = false;

function loop() {
  raf = requestAnimationFrame(loop);
  if (compute()) listeners.forEach((l) => l());
}

function start() {
  if (started || typeof window === "undefined") return;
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
  raf = requestAnimationFrame(loop);
}

export function subscribe(listener: Listener) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getTimeline(): Readonly<Timeline> {
  return timeline;
}

export function getLayout(): Readonly<Layout> {
  return layout;
}

/** Scroll to the start of a chapter (live layout), or its article (static). */
export function scrollToChapter(index: number) {
  const id = CHAPTERS[index];
  const seg = layout.segments[id];
  const live = document.documentElement.dataset.scene === "live";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (live && seg) {
    // A little past the start, so the chapter's first screen is showing.
    window.scrollTo({ top: seg.top + seg.height * 0.02, behavior: reduce ? "auto" : "smooth" });
  } else {
    document.getElementById(`chapter-${id}`)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
}

export function stopTimeline() {
  cancelAnimationFrame(raf);
  started = false;
}
