"use client";

/* The keyboard page: Adrian's CV as a small game. Thock walks across a giant keyboard, and a slam on a
   coloured key breaks it open and drops him into that part of the CV. Everything can be read without
   playing too, from the keys at the top of the screen.

   React draws the interface from the session's `view` (../session.ts). The 3D loads after the page is
   usable, in a chunk of its own, and attaches itself to the session (../world/world.ts). */
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent } from "react";
import { profile } from "../../content";
import { handover, loadWorld } from "../handover";
import { preload } from "../companion";
import { sectionOf, sections } from "../sections";
import { createSession, type Session, type View } from "../session";
import { sound } from "../sound";
import { finish, help, hints, hud, intro, page, say } from "../words";
import { Both, CloseIcon, HelpIcon, Keys, MusicIcon, SoundIcon, UpIcon } from "./bits";
import { Panel } from "./panel";

const keyColor = (color: string) => ({ "--c": color }) as CSSProperties;

/** `fonts`: the class names that bring the page's two typefaces (src/app/keyboard/page.tsx). */
export function KeyboardPage({ fonts }: { fonts: string }) {
  // The browser's document stays the same between the main page and this one, and Next.js keeps both in
  // memory. Back and Forward return to the game as it was; coming in afresh starts a new one.
  const { bfcacheId } = useRouter();
  return <Keyboard key={bfcacheId} fonts={fonts} />;
}

function Keyboard({ fonts }: { fonts: string }) {
  const [session] = useState(() => createSession(handover.falling));
  const view = useSyncExternalStore(session.subscribe, () => session.view, () => session.view);
  const root = useRef<HTMLDivElement>(null), board = useRef<HTMLDivElement>(null), label = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLElement>(null), card = useRef<HTMLElement>(null);
  const pad = useRef<HTMLDivElement>(null), knob = useRef<HTMLDivElement>(null), jump = useRef<HTMLButtonElement>(null), slam = useRef<HTMLButtonElement>(null);
  const { mode, scene, panel, touch } = view;
  const covered = !!panel && !panel.closing; // by a section, which is the page's main part then

  useEffect(() => {
    if (handover.falling) window.history.replaceState({ ...window.history.state, fell: true }, ""); // the main page is one step back
    handover.falling = false;
    const html = document.documentElement;
    html.dataset.page = "keyboard"; // nothing on this page scrolls or bounces (keyboard.css)
    session.begin();
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const { mode: at } = session.view;
      if (e.key === "Escape") {
        if (at === "section") { e.preventDefault(); session.close(); } else session.help(false);
      } else if (e.key === "Enter" && at === "intro" && !(e.target instanceof Element && e.target.closest("button, a"))) {
        e.preventDefault();
        sound.unlock();
        session.start();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", session.route);
    window.addEventListener("hashchange", session.route);
    // the sections' pictures, ahead of the first one
    const ahead = window.setTimeout(() => preload(sections.map((s) => s.id)), 2500);
    return () => {
      delete html.dataset.page;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", session.route);
      window.removeEventListener("hashchange", session.route);
      window.clearTimeout(ahead);
      sound.rest();
    };
  }, [session]);

  useEffect(() => {
    let stop = new AbortController();
    const start = async () => {
      const { signal } = stop;
      try {
        const { createWorld } = await loadWorld();
        const el = { root: root.current, board: board.current, label: label.current, dock: dock.current, intro: card.current, pad: pad.current, knob: knob.current, jump: jump.current, slam: slam.current };
        if (signal.aborted || !el.root || !el.board || !el.label || !el.dock || !el.intro || !el.pad || !el.knob || !el.jump || !el.slam) return;
        const world = await createWorld({
          root: el.root, label: el.label, dock: el.dock, intro: el.intro,
          handles: { board: el.board, pad: el.pad, knob: el.knob, jump: el.jump, slam: el.slam },
          session, signal,
          calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onLost: () => session.detach(true),
          onRestored: () => {
            stop.abort();
            stop = new AbortController();
            session.detach();
            start();
          },
        });
        if (signal.aborted) return;
        if (world) session.attach(world);
        else session.detach(true);
      } catch (e) {
        if (signal.aborted) return;
        console.error(e);
        session.detach(true);
      }
    };
    start();
    return () => {
      stop.abort();
      session.detach();
    };
  }, [session]);

  // the board gets the keyboard's focus back when a section or the controls close
  const busy = !!panel || view.help, was = useRef(false);
  useEffect(() => {
    if (was.current && !busy && mode !== "intro") board.current?.focus({ preventScroll: true });
    was.current = busy;
  }, [busy, mode]);

  return (
    <div
      ref={root}
      className={`kb ${fonts}`}
      data-mode={mode}
      data-scene3d={scene}
      data-touch={touch ?? undefined}
      data-night={view.night || undefined}
      data-help={view.help || undefined}
      data-finish={view.finish || undefined}
      data-falling={view.falling || undefined}
    >
      <div className="kb-stage" role={covered ? undefined : "main"} inert={covered}>
        <div ref={board} className="kb-board" tabIndex={scene === "live" ? 0 : -1} role="img" aria-label={page.board} />
        <div className="kb-vignette" aria-hidden="true" />
        {view.falling && scene === "loading" && <div className="rush" aria-hidden="true" />}
        <Hud view={view} session={session} dock={dock} />
        <div ref={label} className="kb-label" aria-hidden="true">
          <span className="kb-k" data-part="key" />
          <span className="kb-label-words">
            <span data-part="name" />
            <span data-part="how" />
          </span>
        </div>
        <Hint view={view} />
        <Intro view={view} session={session} card={card} />
        <div className="kb-touch" aria-hidden="true">
          <div ref={pad} className="kb-pad">
            <span data-axis="" />
            <span data-axis="" />
            <div ref={knob} className="kb-knob" />
          </div>
          <button ref={slam} className="kb-slam" type="button" tabIndex={-1}>{hud.slam}</button>
          <button ref={jump} className="kb-jump" type="button" tabIndex={-1}>{hud.jump}</button>
        </div>
        {view.finish && <Finish session={session} />}
      </div>
      {panel && <Panel panel={panel} session={session} />}
      <div className="kb-toast" role="status" data-show={view.toast ? "" : undefined}>{view.toast}</div>
    </div>
  );
}

/* eslint-disable @next/next/no-html-link-for-pages -- A plain link on purpose, like the ones on the case
   studies' pages: from a page reached directly the browser loads the home page afresh. */
/** The way back up. Whoever fell in from the main page returns to the spot they left. */
function Home() {
  const back = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !window.history.state?.fell) return;
    e.preventDefault();
    window.history.back();
  };
  return (
    <a className="kb-tool kb-home" href="/" title={page.home} onClick={back}>
      <UpIcon />
      <span>{page.home}</span>
    </a>
  );
}

function Hud({ view, session, dock }: { view: View; session: Session; dock: React.RefObject<HTMLElement | null> }) {
  const n = view.opened.length, all = sections.length;
  /** Lets go of a button after a click, or the space bar would press it again instead of jumping. */
  const press = (act: () => void) => (e: MouseEvent<HTMLButtonElement>) => { act(); e.currentTarget.blur(); };
  return (
    <div className="kb-hud">
      <div className="kb-left">
        <Home />
        <p className="kb-who">
          <strong>{profile.fullName}</strong> <span>{profile.role}</span>
        </p>
      </div>
      <nav ref={dock} className="kb-dock" aria-label={hud.dock}>
        {sections.map((s) => (
          <button key={s.id} type="button" style={keyColor(s.color)} data-seen={view.opened.includes(s.id) ? "" : undefined} onClick={press(() => session.open(s.id))}>
            {s.key}
            <span className="sr-only">, </span>
            <span className="kb-tip">{s.name}</span>
          </button>
        ))}
        <span className="kb-count" data-all={n === all ? "" : undefined}>
          <span aria-hidden="true">{n}/{all}</span>
          <span className="sr-only">{hud.count(n, all)}</span>
        </span>
      </nav>
      <div className="kb-tools">
        <button type="button" className="kb-tool" aria-label={hud.music} title={hud.music} aria-pressed={view.music} onClick={press(session.toggleMusic)}>
          <MusicIcon on={view.music} />
        </button>
        <button type="button" className="kb-tool" aria-label={hud.sound} title={hud.sound} aria-pressed={view.sound} onClick={press(session.toggleSound)}>
          <SoundIcon on={view.sound} />
        </button>
        <button type="button" className="kb-tool kb-tool-help" aria-label={hud.help} title={hud.help} aria-expanded={view.help} onClick={press(() => session.help())}>
          <HelpIcon />
        </button>
      </div>
    </div>
  );
}

/** Keeps the last hint while it fades out. */
function Hint({ view: { hint, touch } }: { view: View }) {
  const [last, setLast] = useState(hint);
  if (hint && hint !== last) setLast(hint);
  return (
    <div className="kb-hint" role="status" data-show={hint ? "" : undefined}>
      {last === "nice" && <span className="kb-ok" aria-hidden="true">✓</span>}
      {last && <Keys text={say(hints[last], !!touch)} />}
    </div>
  );
}

/** The title card, and while playing the same card with the controls. Without 3D it is a menu. */
function Intro({ view, session, card }: { view: View; session: Session; card: React.RefObject<HTMLElement | null> }) {
  const none = view.scene === "none", open = !view.falling && (view.mode === "intro" || view.help);
  // while the card fades out it keeps saying what it said
  const now = view.help ? "help" : view.mode === "intro" ? "title" : null;
  const [as, setAs] = useState(now ?? "title");
  if (now && now !== as) setAs(now);
  return (
    <section ref={card} className="kb-intro" data-as={as} data-open={open ? "" : undefined} aria-label={as === "help" ? help.title : undefined}>
      {as === "title" && (
        <div className="kb-name">
          {/* an open section has the page's one h1 */}
          {view.panel ? <p className="kb-h1">{profile.fullName}</p> : <h1 className="kb-h1">{profile.fullName}</h1>}
          <p className="kb-role">{intro.role}</p>
          <p className="kb-pitch">{none ? intro.noBoard : <Both said={intro.lede} />}</p>
        </div>
      )}
      <div className="kb-card">
        {as === "help" && (
          <>
            <h2>{help.title}</h2>
            <p><Both said={help.text} /></p>
          </>
        )}
        {none ? (
          <div className="kb-menu">
            {sections.map((s) => (
              <button key={s.id} type="button" className="kb-go" style={keyColor(s.color)} onClick={() => session.open(s.id)}>
                <span className="kb-k" aria-hidden="true">{s.key}</span>
                {s.name}
              </button>
            ))}
          </div>
        ) : (
          <>
            <Controls for="keys" />
            <Controls for="touch" />
            <div className="kb-actions">
              {as === "help" ? (
                <button type="button" className="kb-start" onClick={() => session.help(false)}>{help.resume}</button>
              ) : (
                <button type="button" className="kb-start" disabled={view.scene !== "live"} onClick={session.start}>{view.scene === "live" ? intro.start : intro.wait}</button>
              )}
              <button type="button" className="kb-quiet" onClick={() => session.open("about")}>{intro.skip}</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

const Controls = ({ for: who }: { for: "keys" | "touch" }) => (
  <dl className={`kb-controls kb-for-${who}`}>
    {help.controls[who].map(([what, how]) => (
      <div key={what}>
        <dt>{what}</dt>
        <dd><Keys text={how} /></dd>
      </div>
    ))}
  </dl>
);

/** All seven have been opened. */
function Finish({ session }: { session: Session }) {
  const to = (id: "resume" | "contact", words: string) => (
    <button type="button" className="kb-go" style={keyColor(sectionOf(id).color)} onClick={() => session.open(id)}>
      <span className="kb-k" aria-hidden="true">{sectionOf(id).key}</span>
      {words}
    </button>
  );
  return (
    <div className="kb-finish" role="status">
      <button type="button" className="kb-finish-x" aria-label={hud.close} onClick={session.dismiss}><CloseIcon /></button>
      <p><strong>{finish.title}</strong> {finish.text}</p>
      <div>{to("resume", finish.cv)}{to("contact", finish.contact)}</div>
    </div>
  );
}
