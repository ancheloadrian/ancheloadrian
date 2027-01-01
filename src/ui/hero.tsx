import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { chapters, hero, images, navLinks, profile, threeD, video } from "../content";
import type { WayDown } from "../keyboard/handover";
import { KEYBOARD_PATH, page as keyboardPage } from "../keyboard/words";
import { scrollToChapter, scrollToId } from "../timeline";
import { ArrowDown, ArrowSide, ArrowUpRight, CvButton, Rings } from "./shared";
import { hitPicture } from "./way-down";

/* The landing screen, composed like the lomo reference: nav pills, a small
   two-line tagline, the giant two-line headline with Thock standing on the
   second line, the black "Say hello" blob beside him, two floating props
   (a cursor and a clapperboard), and a fan of cards with round arrows. */

export function Hero({ way }: { way: WayDown }) {
  return (
    <section className="hero" data-hero id="top">
      <div className="hero-comp">
        <Rings />
        <header className="nav">
          <a className="logo" href="#top">
            {hero.logo} <b>{hero.badge}</b>
            <span className="sr-only">, back to the top</span>
          </a>
          <nav className="nav-pills" aria-label="Sections">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <CvButton className="nav-cv" />
        </header>

        <p className="tagline">
          {hero.tagline.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </p>
        <h1 className="headline">
          <span className="l1" aria-hidden="true">{hero.line1}</span>{" "}
          <span className="l2" aria-hidden="true">{hero.line2}</span>{" "}
          <span className="sr-only">
            Meet {profile.fullName}, {profile.role.toLowerCase()} at {profile.employer}.
          </span>
        </h1>

        <a className="talk" href="#contact">
          {hero.cta}
          <ArrowUpRight />
        </a>
        {/* Five hits on Thock lead to the keyboard page. Nobody can hit him with a keyboard or a screen
            reader, so they get a link, which shows only while it has the focus. */}
        <a className="skip" href={KEYBOARD_PATH}>
          {keyboardPage.link}
        </a>
        <div className="slot slot-thock" data-slot="thock" aria-hidden="true" onClick={(e) => hitPicture(e.currentTarget, way)}>
          <img className="poster" src="/posters/thock.webp" alt="" decoding="async" fetchPriority="high" />
        </div>
        <div className="slot slot-a" data-slot="float-a" aria-hidden="true">
          <img className="poster" src="/posters/clapper.webp" alt="" decoding="async" />
        </div>
        <div className="slot slot-b" data-slot="float-b" aria-hidden="true">
          <img className="poster" src="/posters/cursor.webp" alt="" decoding="async" />
        </div>
        <Fan />
      </div>
    </section>
  );
}

/** The cards, in the order the fan turns: the software first, because that is Adrian's work, then the
    visuals. The first four play a chapter of the walkthrough; Video, Images and 3D lead to their
    blocks in the Visuals section. The fan opens on Frontend, with Design and Backend at its sides. */
const made = { video, images, "3d": threeD };
const cards = (["design", "frontend", "backend", "delivery", "video", "images", "3d"] as const).map((id) => {
  if (id in made) {
    const { label, card } = made[id as keyof typeof made];
    return { id, label, card, does: "Go to this part of Visuals", open: () => scrollToId(id) };
  }
  const k = chapters.findIndex((c) => c.id === id);
  return { id, label: chapters[k].label, card: chapters[k].card, does: "Play this chapter", open: () => scrollToChapter(k) };
});

function Fan() {
  const n = cards.length;
  const [i, setI] = useState(() => cards.findIndex((c) => c.id === "frontend"));
  const prev = (i + n - 1) % n;
  const next = (i + 1) % n;
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); setI(prev); }
    if (e.key === "ArrowRight") { e.preventDefault(); setI(next); }
  };
  // On touch screens the fan also turns with a sideways swipe (.fan-card has touch-action: pan-y,
  // so a vertical drag still scrolls the page).
  const from = useRef<{ x: number; y: number } | null>(null);
  const swipe = {
    onPointerDown: (e: PointerEvent) => {
      from.current = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY };
    },
    onPointerCancel: () => {
      from.current = null;
    },
    onPointerUp: (e: PointerEvent) => {
      const s = from.current;
      from.current = null;
      if (!s) return;
      const dx = e.clientX - s.x, dy = e.clientY - s.y;
      if (Math.abs(dx) > 32 && Math.abs(dx) > 1.4 * Math.abs(dy)) setI(dx < 0 ? next : prev);
    },
  };
  return (
    <div className="fan" role="group" aria-label={`What Adrian does, ${n} cards`} onKeyDown={onKey}>
      <button type="button" className="fan-arrow prev" aria-label={`Previous card, ${cards[prev].label}`} onClick={() => setI(prev)}>
        <ArrowSide dir="left" />
      </button>
      <div className="fan-cards" {...swipe}>
        {cards.map((c, k) => {
          const pos = k === i ? "center" : k === prev ? "left" : k === next ? "right" : "back";
          return (
            <button
              key={c.id}
              type="button"
              className={`fan-card ${pos}`}
              tabIndex={pos === "back" ? -1 : 0}
              aria-hidden={pos === "back" ? true : undefined}
              aria-label={pos === "center" ? undefined : `Show ${c.label}`}
              onClick={() => (pos === "center" ? c.open() : setI(k))}
            >
              <img className="fan-obj" src={`/posters/obj-${c.id}.webp`} alt="" decoding="async" />
              <span className="fan-go" aria-hidden="true">
                <ArrowDown />
              </span>
              <span className="fan-title">{c.label}</span>
              <span className="fan-desc">{c.card}</span>
              <span className="fan-side" aria-hidden="true">{c.label}</span>
              <span className="sr-only">. {c.does}</span>
            </button>
          );
        })}
      </div>
      <button type="button" className="fan-arrow next" aria-label={`Next card, ${cards[next].label}`} onClick={() => setI(next)}>
        <ArrowSide dir="right" />
      </button>
    </div>
  );
}
