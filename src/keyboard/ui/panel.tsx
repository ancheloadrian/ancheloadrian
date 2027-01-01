import { useEffect, useId, useLayoutEffect, useMemo, useRef, type CSSProperties } from "react";
import { tokens } from "../../generated/tokens";
import { createCompanion, type Companion } from "../companion";
import { sectionOf, sections } from "../sections";
import type { Panel as PanelView, Session } from "../session";
import { hud } from "../words";
import { CloseIcon } from "./bits";
import { SectionPage, Tools } from "./pages";

/* An open section: a sheet of paper over the board. It grows as a circle in the key's colour out of the
   broken key and then clears to the page; closing, it shrinks away to the middle of the screen. */

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const EASE = "cubic-bezier(0.62, 0, 0.25, 1)";
const OPEN = 580, CLOSE = 480;

/** A circle around a point, and how big it must be to cover the far corner of the window. */
const circle = (r: number, at: { x: number; y: number }) => `circle(${Math.ceil(r)}px at ${at.x.toFixed(0)}px ${at.y.toFixed(0)}px)`;
const reach = ({ x, y }: { x: number; y: number }) => Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 16;

export function Panel({ panel, session }: { panel: PanelView; session: Session }) {
  const box = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const { id, anchor, from, closing } = panel;
  const section = sectionOf(id);

  // open
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const clear = () => { el.dataset.shown = ""; session.shown(); };
    if (!from || calm()) { clear(); return; }
    const wipe = el.animate({ clipPath: [circle(0, from), circle(reach(from), from)] }, { duration: OPEN, easing: EASE });
    wipe.finished.then(clear, () => {});
    return () => wipe.cancel();
  }, [from, session]);

  // close: the colour comes back over the page first
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || !closing) return;
    if (calm()) { session.gone(); return; }
    delete el.dataset.shown;
    const middle = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const wipe = el.animate({ clipPath: [circle(reach(middle), middle), circle(0, middle)] }, { duration: CLOSE, delay: 140, easing: EASE, fill: "both" });
    wipe.finished.then(() => session.gone(), () => {});
    return () => wipe.cancel();
  }, [closing, session]);

  // on a phone the browser's own bar takes the section's colour
  useEffect(() => {
    const bar = document.querySelector('meta[name="theme-color"]');
    bar?.setAttribute("content", closing ? tokens.color.keyboard.mat : section.color);
    return () => bar?.setAttribute("content", tokens.color.keyboard.mat);
  }, [closing, section.color]);

  return (
    <div ref={box} className="kb-panel" role="dialog" aria-modal="true" aria-labelledby={titleId} style={{ "--accent": section.color } as CSSProperties}>
      <header className="kb-bar">
        <span className="kb-bar-key" aria-hidden="true">{section.key}</span>
        <h1 id={titleId}>{section.name}</h1>
        <nav className="kb-tabs" aria-label={hud.tabs}>
          {sections.map((s) => (
            <button key={s.id} type="button" title={s.name} aria-current={s.id === id ? "true" : undefined} onClick={() => session.open(s.id)}>
              {s.key}
              <span className="sr-only">, {s.name}</span>
            </button>
          ))}
        </nav>
        <button type="button" className="kb-close" onClick={session.close}>
          <kbd aria-hidden="true">Esc</kbd>
          <CloseIcon />
          <span className="kb-close-long">{hud.back}</span>
          <span className="kb-close-short">{hud.close}</span>
        </button>
      </header>
      <Sheet key={id} panel={panel} anchor={anchor} session={session} box={box} />
      <div className="kb-cover" aria-hidden="true" />
    </div>
  );
}

/** The scrolling part, new for every section: it starts at the top, and Thock starts in its picture. */
function Sheet({ panel, anchor, session, box }: { panel: PanelView; anchor: string | null; session: Session; box: React.RefObject<HTMLDivElement | null> }) {
  const scroller = useRef<HTMLDivElement>(null), page = useRef<HTMLElement>(null);
  const companion = useRef<Companion | null>(null);
  const read = useRef(false); // the section has been open for a while: go to a part of it smoothly
  const { id } = panel;

  useEffect(() => {
    const s = scroller.current, p = page.current;
    if (!s || !p) return;
    // on a wide window the bar lines up with the page under it, whose scrollbar takes a few pixels
    box.current?.style.setProperty("--scrollbar", `${s.offsetWidth - s.clientWidth}px`);
    s.focus({ preventScroll: true });
    if (calm()) return;
    const c = (companion.current = createCompanion(p, s, id));
    return () => { c.leave(); companion.current = null; };
  }, [id, box]);

  useEffect(() => {
    const el = anchor && document.getElementById(anchor);
    if (el) el.scrollIntoView({ block: "start", behavior: read.current && !calm() ? "smooth" : "instant" });
    read.current = true;
  }, [anchor, panel]);

  const tools = useMemo(() => ({ session, companion: () => companion.current }), [session]);
  return (
    <div ref={scroller} className="kb-scroll" tabIndex={0}>
      <main ref={page} className="kb-page">
        <Tools value={tools}>
          <SectionPage id={id} />
        </Tools>
      </main>
    </div>
  );
}
