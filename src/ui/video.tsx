import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { video } from "../content";
import { Pause, Play, useSideDrag } from "./shared";

const { film } = video;
const vars = (v: Record<`--${string}`, number>) => v as CSSProperties;
const whole = (t: number) => String(Math.floor(t)); // the clock counts in whole seconds
const shotAt = (t: number) => film.shots.findLast((s) => t >= s.start) ?? film.shots[0];
/** What a screen reader hears for a place on the timeline: the time and the title on screen. */
const says = (t: number) => `${t.toFixed(1)} seconds, ${shotAt(t).title.join(" ")}`;

/** The editing desk: the film above its own timeline. It plays while it is on screen; the
    button stops it, and the playhead can be dragged (or moved with the arrow keys). `--t` is the
    time in seconds; the playhead's place follows from it in CSS. */
export function EditingDesk() {
  const root = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLVideoElement>(null);
  const time = useRef<HTMLElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const [playing, setPlaying] = useState(false);
  const [near, setNear] = useState(false); // close enough to fetch the film and the small frames
  /** The visitor stopped it, so it stays stopped when it comes back on screen. */
  const held = useRef(false);
  const at = useRef<number>(film.posterAt); // the playhead, in seconds
  const wanted = useRef(-1); // where the visitor put it, while the film catches up

  /** Moves the playhead. The clock and the slider follow once a second while the film plays,
      and at once when the visitor moves it. */
  const show = (t: number, moved = false) => {
    at.current = t;
    root.current?.style.setProperty("--t", t.toFixed(3));
    if (!time.current || !range.current || (!moved && time.current.textContent === whole(t))) return;
    time.current.textContent = whole(t);
    range.current.value = String(t);
    range.current.setAttribute("aria-valuetext", says(t));
  };

  useEffect(() => {
    const v = media.current, el = root.current;
    if (!v || !el) return;
    v.muted = true; // the server's HTML can't carry it, and browsers only start silent video by themselves
    let raf = 0;
    // Until there is a frame to show, the playhead stays where the poster is: the film may never
    // start by itself (a phone saving power refuses).
    const started = () => el.hasAttribute("data-started");
    const follow = () => {
      if (started()) show(v.currentTime);
      raf = requestAnimationFrame(follow);
    };
    const on = () => {
      setPlaying(true);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(follow);
    };
    const off = () => {
      setPlaying(false);
      cancelAnimationFrame(raf);
      if (wanted.current < 0 && started()) show(v.currentTime, true); // unless the visitor has just put it somewhere else
    };
    // the poster stays until there is a frame to put in its place
    const picture = () => el.toggleAttribute("data-started", true);
    const caughtUp = () => {
      picture();
      if (wanted.current >= 0 && Math.abs(wanted.current - v.currentTime) > 0.04) v.currentTime = wanted.current;
      else wanted.current = -1;
    };
    v.addEventListener("play", on);
    v.addEventListener("pause", off);
    v.addEventListener("playing", picture);
    v.addEventListener("seeked", caughtUp);
    // fetched when it is about a screen away, played while at least half of it shows
    const coming = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        coming.disconnect();
        setNear(true);
        v.preload = "auto";
        if (v.paused) v.load(); // playing already (a jump straight here) means it is loading too
      },
      { rootMargin: "100% 0px" },
    );
    coming.observe(v);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const inView = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio < 0.5) v.pause();
        else if (!calm && !held.current) v.play().catch(() => {}); // a phone saving power may refuse
      },
      { threshold: [0, 0.5] },
    );
    inView.observe(v);
    return () => {
      cancelAnimationFrame(raf);
      coming.disconnect();
      inView.disconnect();
      v.removeEventListener("play", on);
      v.removeEventListener("pause", off);
      v.removeEventListener("playing", picture);
      v.removeEventListener("seeked", caughtUp);
    };
  }, []);

  const play = () => {
    held.current = false;
    media.current?.play().catch(() => {});
  };
  const stop = () => {
    held.current = true;
    media.current?.pause();
  };
  /** Put the playhead at t. The film follows as fast as it can seek. */
  const seek = (t: number) => {
    const v = media.current;
    if (!v) return;
    const to = Math.max(0, Math.min(film.length - 0.05, t));
    stop();
    show(to, true);
    wanted.current = to;
    if (v.readyState === 0) v.addEventListener("loadedmetadata", () => { v.currentTime = wanted.current; }, { once: true });
    else if (!v.seeking) v.currentTime = to;
  };

  /** Whether the film was playing when the playhead was taken, so letting go carries on. */
  const resume = useRef(false);
  const tracks = useSideDrag({
    take: () => { resume.current = !media.current?.paused; },
    move: (share) => seek(share * film.length),
    release: () => { if (resume.current) play(); },
  });
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const by = { ArrowRight: 0.25, ArrowUp: 0.25, ArrowLeft: -0.25, ArrowDown: -0.25 }[e.key];
    if (by === undefined) return; // Home, End and Page Up/Down work as in any slider
    e.preventDefault();
    seek(at.current + by);
  };

  return (
    <div className="cut" ref={root} style={vars({ "--len": film.length, "--t": film.posterAt })}>
      <div className="cut-view">
        <img src="/video/demo-poster.webp" alt={film.alt} width={1280} height={720} loading="lazy" decoding="async" />
        <video ref={media} src="/video/demo.mp4" muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true" />
      </div>
      <div className="cut-bar">
        <button type="button" className="cut-play" aria-label={playing ? "Pause the demo film" : "Play the demo film"} onClick={playing ? stop : play}>
          {playing ? <Pause /> : <Play />}
        </button>
        <span className="cut-clock">
          <b ref={time}>{whole(film.posterAt)}</b> of {film.length} seconds
        </span>
        <span className="cut-hint" aria-hidden="true">Drag the playhead</span>
      </div>
      <div className="cut-tracks" {...tracks}>
        <div className="cut-ruler" aria-hidden="true">
          {[0, 3, 6].map((s) => (
            <span key={s} style={vars({ "--s": s })}>{s} s</span>
          ))}
        </div>
        <ol className="cut-row cut-shots" aria-hidden="true">
          {film.shots.map((s, i) => (
            <li key={s.id} className={s.made === "Generated" ? "made" : undefined} style={{ ...clip(i), backgroundImage: near ? `url(/video/demo-${s.id}.webp)` : undefined }}>
              <span>{s.made}</span>
            </li>
          ))}
        </ol>
        <ol className="cut-row cut-titles" aria-hidden="true">
          {film.shots.map((s, i) => (
            <li key={s.id} style={clip(i)}>
              <span>{s.title.join(" ")}</span>
            </li>
          ))}
        </ol>
        <i className="cut-head" aria-hidden="true" />
        <input
          ref={range} type="range" min={0} max={film.length} step={0.01} defaultValue={film.posterAt}
          aria-label="Playhead" aria-valuetext={says(film.posterAt)}
          onKeyDown={onKey} onInput={(e) => seek(Number(e.currentTarget.value))}
        />
      </div>
    </div>
  );
}

/** Where shot i sits on the tracks: its start and its length, in seconds. */
function clip(i: number) {
  const { start } = film.shots[i];
  return vars({ "--s": start, "--d": (film.shots[i + 1]?.start ?? film.length) - start });
}
