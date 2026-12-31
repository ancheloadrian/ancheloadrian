import { useLayoutEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import { contact } from "../content";
import { getTimeline, subscribe } from "../timeline";

export function ArrowUpRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}
export function ArrowDown() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v15M6 13l6 6 6-6" />
    </svg>
  );
}
export function ArrowUp() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20V5M6 11l6-6 6 6" />
    </svg>
  );
}
export function ArrowSide({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {dir === "left" ? <path d="M20 12H4M10 6l-6 6 6 6" /> : <path d="M4 12h16M14 6l6 6-6 6" />}
    </svg>
  );
}

export function Play() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 5.5v13l10.5-6.5z" />
    </svg>
  );
}
export function Pause() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4.4" strokeLinecap="round" aria-hidden="true">
      <path d="M8 6v12M16 6v12" />
    </svg>
  );
}

export function Rings() {
  return (
    <div className="rings" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}

/** A section's big title, and under it a line of introduction. The line is a paragraph of its own, so
    the heading stays the two or three words that search engines and screen readers list. */
export function BandHead({ id, title, intro, className = "big" }: { id: string; title: ReactNode; intro?: string; className?: string }) {
  return (
    <div className="band-head">
      <h2 id={id} className={`${className} display`}>{title}</h2>
      {intro && <p>{intro}</p>}
    </div>
  );
}

/** Re-render only when the selected slice of the timeline changes. The same cached
    read serves the server snapshot: before the timeline starts (it starts on the first
    subscribe, after hydration) it returns the defaults the server rendered with. */
export function useTimelineSlice<T>(select: () => T): T {
  const cache = useRef<{ key: string; value: T } | null>(null);
  const read = () => {
    const value = select();
    const key = JSON.stringify(value);
    if (!cache.current || cache.current.key !== key) cache.current = { key, value };
    return cache.current.value;
  };
  return useSyncExternalStore(subscribe, read, read);
}

export function useStoryState() {
  return useTimelineSlice(() => {
    const t = getTimeline();
    return { active: t.active, screenChapter: t.screenChapter, screenStep: t.screenStep };
  });
}

/** Dragging sideways over an element, for a playhead or a handle. `move` gets the place as a share of
    the element's width (0…1, or outside it once the pointer leaves). A mouse takes hold at once. A
    finger may only be scrolling the page, so it has to go sideways first, or tap. The element needs
    touch-action: pan-y. */
export function useSideDrag({ take, move, release }: { take?: () => void; move: (share: number) => void; release?: () => void }) {
  const drag = useRef<{ x: number; y: number; taken: boolean } | null>(null);
  const place = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    move((e.clientX - r.left) / r.width);
  };
  const hold = (d: { taken: boolean }, e: PointerEvent<HTMLElement>) => {
    d.taken = true;
    take?.();
    place(e);
  };
  const drop = () => {
    if (drag.current?.taken) release?.();
    drag.current = null;
  };
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (!e.isPrimary || e.button !== 0) return;
      const d = (drag.current = { x: e.clientX, y: e.clientY, taken: false });
      e.currentTarget.setPointerCapture(e.pointerId);
      if (e.pointerType === "mouse") hold(d, e);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (!d) return;
      const dx = Math.abs(e.clientX - d.x), dy = Math.abs(e.clientY - d.y);
      if (d.taken) place(e);
      else if (dx > 5 && dx > dy) hold(d, e);
      else if (dy > 5) drag.current = null; // it is a scroll: the page's business
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      if (drag.current && !drag.current.taken) hold(drag.current, e); // a tap
      drop();
    },
    onPointerCancel: drop,
  };
}

/** Scales fixed-size content (the 960×600 laptop screen) to the width it is given. */
export function FitBox({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / width));
    ro.observe(el);
    setScale(el.clientWidth / width);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={ref} style={{ position: "relative", width: "100%", height: height * scale, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width, height, transform: `scale(${scale})`, transformOrigin: "0 0" }}>{children}</div>
    </div>
  );
}

/* ---------------------------------------------------------------- CV download */
export function CvButton({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <a className={className} href={contact.cvUrl} download={contact.cvDownloadName}>
      {children ?? (
        <>
          <span>Download CV</span>
          <ArrowDown />
        </>
      )}
    </a>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState<"ok" | "fail" | null>(null);
  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone("ok");
    } catch {
      setDone("fail");
    }
    window.setTimeout(() => setDone(null), 2200);
  };
  return (
    <button type="button" className="btn" onClick={onClick}>
      <span aria-live="polite">{done === "ok" ? "Copied" : done === "fail" ? "Select and copy" : "Copy"}</span>
      <span className="sr-only"> {label}</span>
    </button>
  );
}
