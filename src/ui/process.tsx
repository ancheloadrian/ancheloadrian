import { useEffect, useRef, type KeyboardEvent } from "react";
import { chapters, demoNote, demoNoteShort, walkthrough, type Chapter } from "../content";
import type { WayDown } from "../keyboard/handover";
import { quadMatrix } from "../scene/projection";
import { Screen } from "../screens/screen";
import { Code } from "../screens/parts";
import { SCREEN_H, SCREEN_W } from "../screens/tokens";
import { scrollToChapter, scrollToId } from "../timeline";
import { ArrowDown, ArrowUp, Rings, useStoryState } from "./shared";
import workQuad from "../generated/poster-work-quad.json";

const setScene = (mode: "loading" | "live" | "static") => {
  document.documentElement.dataset.scene = mode;
};

/** The sticky WebGL layer: one canvas for Thock, the laptop and the props, plus the laptop's HTML screen.
    `way`: what happens when he is hit. */
export function Stage({ storyRef, way }: { storyRef: React.RefObject<HTMLDivElement | null>; way: WayDown }) {
  const layer = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const s = useStoryState();

  useEffect(() => {
    const el = { layer: layer.current, overlay: overlay.current, story: storyRef.current };
    if (!el.layer || !el.overlay || !el.story) return;
    const { layer: box, overlay: ov, story } = el as { layer: HTMLDivElement; overlay: HTMLDivElement; story: HTMLDivElement };
    let stop = new AbortController();
    // three.js and the scene load after the page has painted and is usable; the posters
    // stand in until the first live frame.
    const start = async () => {
      const { signal } = stop;
      setScene("loading");
      // Every stage draws on a canvas of its own. This page stays in memory while the visitor is on the
      // keyboard page, and a second stage on the first one's canvas would inherit its leftovers.
      const c = document.createElement("canvas");
      c.className = "stage-canvas";
      box.prepend(c);
      signal.addEventListener("abort", () => c.remove(), { once: true });
      try {
        const { createStage } = await import("../scene/stage");
        await createStage({
          canvas: c,
          overlay: ov,
          story,
          reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          signal,
          way,
          onReady: () => setScene("live"),
          onFail: () => setScene("static"),
          onRestored: () => {
            stop.abort();
            stop = new AbortController();
            start();
          },
        });
      } catch (e) {
        if (signal.aborted) return;
        console.error(e);
        setScene("static");
      }
    };
    let timer = 0;
    const raf = requestAnimationFrame(() => {
      timer = window.setTimeout(start);
    });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      stop.abort();
    };
  }, [storyRef, way]);

  return (
    <div ref={layer} className="stage" aria-hidden="true">
      <div ref={overlay} className="stage-screen">
        <Screen chapter={s.screenChapter} step={s.screenStep} />
        <span className="notch" />
      </div>
    </div>
  );
}

/** Quad of the laptop screen inside /posters/work.webp, as fractions of the image (written by `npm run posters`). */
const POSTER_QUAD: Array<{ x: number; y: number }> = workQuad.quad;

/** Without WebGL: the workspace poster with the live HTML screen pinned onto it. */
function StaticWorkspace() {
  const box = useRef<HTMLDivElement>(null);
  const scr = useRef<HTMLDivElement>(null);
  const s = useStoryState();
  const quad = POSTER_QUAD;
  useEffect(() => {
    const el = box.current, sc = scr.current;
    if (!el || !sc) return;
    const place = () => {
      const W = el.clientWidth, H = el.clientHeight;
      const aspect = 1.25; // /posters/work.webp is 1500×1200
      let w = W, h = W / aspect;
      if (h > H) { h = H; w = H * aspect; }
      const ox = (W - w) / 2, oy = (H - h) / 2;
      sc.style.transform = quadMatrix(SCREEN_W, SCREEN_H, quad.map((p) => ({ x: ox + p.x * w, y: oy + p.y * h })));
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [quad]);
  return (
    <div ref={box} className="absolute inset-0" aria-hidden="true">
      <img className="poster" src="/posters/work.webp" alt="" decoding="async" loading="lazy" />
      <div ref={scr} className="static-screen">
        <Screen chapter={s.screenChapter < 0 ? -1 : s.screenChapter} step={s.screenStep} />
        <span className="notch" />
      </div>
    </div>
  );
}

/** Left/Right (and Home/End) move between the chapter tabs and play the chapter they land on. */
function onTabKey(e: KeyboardEvent<HTMLDivElement>) {
  const tabs = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")];
  const at = tabs.indexOf(e.target as HTMLElement);
  const last = tabs.length - 1;
  const to = { ArrowRight: at === last ? 0 : at + 1, ArrowLeft: at <= 0 ? last : at - 1, Home: 0, End: last }[e.key];
  if (at < 0 || to === undefined) return;
  e.preventDefault();
  tabs[to].focus({ preventScroll: true });
  scrollToChapter(to);
}

export function Process() {
  const s = useStoryState();
  const active = s.active;
  const started = s.screenChapter >= 0;
  return (
    <section id="process" className="process" data-process aria-labelledby="process-title">
      <div className="process-sticky" data-process-sticky>
        <div className="process-copy">
          <h2 id="process-title" className="process-title display">{walkthrough.title}</h2>
          <div className="tabs" role="tablist" aria-label="Chapters" onKeyDown={onTabKey}>
            {chapters.map((ch, i) => (
              <button
                key={ch.id}
                type="button"
                role="tab"
                id={`tab-${ch.id}`}
                aria-selected={started && i === active}
                aria-controls={`panel-${ch.id}`}
                aria-label={ch.title}
                className="tab"
                onClick={() => scrollToChapter(i)}
              >
                <span className="wide-only">{ch.title}</span>
                <span className="compact-only">{ch.label}</span>
              </button>
            ))}
          </div>
          {/* The intro and every chapter are in the page, stacked in one cell; CSS shows the
              active one. Until the first chapter starts the intro says what the walkthrough is. */}
          <div className="chapters" data-started={started}>
            <div className={`chapter chapter-intro ${started ? "" : "is-active"}`}>
              {/* shown only where the section title above is out of sight (CSS), and only for the eye */}
              <p className="display intro-title" aria-hidden="true">{walkthrough.title}</p>
              <p className="chapter-summary">
                <span className="wide-only">{walkthrough.intro}</span>
                <span className="compact-only">{walkthrough.introShort}</span>
              </p>
              {/* what is coming, in the detail card's place (so it shows only where a detail card would) */}
              <div className="detail">
                <p className="detail-title">{walkthrough.agenda}</p>
                <ol>
                  {chapters.map((c) => (
                    <li key={c.id}>
                      <span>
                        <b>{c.label}.</b> {c.card}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              <p className="scroll-cue">
                {walkthrough.cue}
                <ArrowDown />
              </p>
            </div>
            {chapters.map((c, i) => (
              <div key={c.id} id={`panel-${c.id}`} role="tabpanel" aria-labelledby={`tab-${c.id}`} className={`chapter ${started && i === active ? "is-active" : ""}`}>
                <h3 className="display">{c.title}</h3>
                <p className="chapter-summary">{c.summary}</p>
                <Detail detail={c.detail} />
                <div className="steps" role="group" aria-label="Screen steps">
                  {c.steps.map((st, k) => {
                    const on = started && i === active && s.screenChapter === active && k <= s.screenStep;
                    const now = on && k === s.screenStep;
                    return (
                      <span key={st} className={`${on ? "on" : ""} ${now ? "now" : ""}`} aria-current={now ? "step" : undefined}>
                        {st}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="process-foot">
            <div className="jump" role="group" aria-label="Leave the walkthrough">
              <button type="button" className="jump-btn" onClick={() => scrollToId("top")}>
                <ArrowUp />
                <span className="wide-only">Back to top</span>
                <span className="compact-only">Top<span className="sr-only"> of the page</span></span>
              </button>
              <button type="button" className="jump-btn" onClick={() => scrollToId("work")}>
                <span className="wide-only">Skip to work</span>
                <span className="compact-only">Skip<span className="sr-only"> to work</span></span>
                <ArrowDown />
              </button>
            </div>
            <p className="demo-note">
              <span className="note-long">{demoNote}</span>
              <span className="note-short">{demoNoteShort}</span>
            </p>
          </div>
        </div>
        <div className="panel" data-panel>
          <Rings />
          <StaticWorkspace />
        </div>
      </div>
      <div className="process-segments" aria-hidden="true">
        <div data-segment="hold" />
        {chapters.map((ch) => (
          <div key={ch.id} className="segment" data-segment={ch.id} id={`chapter-${ch.id}`} />
        ))}
        <div className="tail" />
      </div>
    </section>
  );
}

function Detail({ detail }: { detail: Chapter["detail"] }) {
  if (detail.kind === "decision")
    return (
      <div className="detail">
        <p className="detail-title">{detail.heading}</p>
        <p>{detail.body}</p>
      </div>
    );
  if (detail.kind === "code")
    return (
      <div className="detail code">
        <p className="detail-title">
          {detail.heading} · {detail.file}
        </p>
        {/* 13.5 px, or smaller so the longest line (54 characters) fits the card; under 11 px it wraps instead (CSS) */}
        <Code code={detail.code} fontSize="clamp(11px, calc((100cqi - 16px) / 32.6), 13.5px)" lineNumbers={false} />
      </div>
    );
  if (detail.kind === "steps")
    return (
      <div className="detail">
        <p className="detail-title">{detail.heading}</p>
        <ol>
          {detail.items.map((it) => (
            <li key={it.title}>
              <span>
                <b>{it.title}.</b> {it.body}
              </span>
            </li>
          ))}
        </ol>
      </div>
    );
  return (
    <div className="detail">
      <p className="detail-title">{detail.heading}</p>
      <ul>
        {detail.items.map((it) => (
          <li key={it}>
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
