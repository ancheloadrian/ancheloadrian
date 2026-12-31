import { useEffect, useRef, useState } from "react";
import { navLinks } from "../content";
import { getLayout } from "../timeline";

/**
 * The section links again, as a small bar at the top of the screen, for the long read after
 * the walkthrough. It slides in when the reader scrolls up and gets out of the way when they
 * scroll down. It never shows on the landing screen (the full nav is there) or during the
 * walkthrough (which has its own tabs, Top and Skip).
 */
const SHOW_AFTER = 28; // px scrolled up before it appears
const HIDE_AFTER = 8; // px scrolled down before it leaves
/** Sections without a link of their own light up the one they follow. */
const PART_OF: Record<string, string> = { visuals: "work" };

export function SectionBar() {
  const bar = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    let last = window.scrollY;
    let turn = last; // where the current scroll direction began
    let dir = 0;
    let shown = false;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const d = Math.sign(y - last);
      if (d && d !== dir) {
        dir = d;
        turn = last;
      }
      last = y;
      const past = y > getLayout().processEnd + window.innerHeight * 0.6;
      const next = past && (shown ? !(dir > 0 && y - turn > HIDE_AFTER) : dir < 0 && turn - y > SHOW_AFTER);
      if (next === shown) return;
      shown = next;
      bar.current?.toggleAttribute("data-show", shown);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    // The section crossing the upper middle of the screen is the current one.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(PART_OF[e.target.id] ?? e.target.id);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    for (const id of [...navLinks.map((l) => l.href.slice(1)), ...Object.keys(PART_OF)]) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <nav className="section-bar" aria-label="Sections, quick links" ref={bar}>
      {navLinks.map((l) => (
        <a key={l.href} href={l.href} aria-current={current === l.href.slice(1) ? "true" : undefined}>
          {l.label}
        </a>
      ))}
    </nav>
  );
}
