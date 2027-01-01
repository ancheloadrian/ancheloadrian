"use client";

/* The whole page. One client tree: the scroll timeline, the WebGL stage and the
   chapter UI all share state, so the page is a single client component that
   Next.js still prerenders to HTML at build time. */
import { useEffect, useRef } from "react";
import { CaseView } from "./case-study";
import { Footer } from "./footer";
import { Hero } from "./hero";
import { Process, Stage } from "./process";
import { SectionBar } from "./section-bar";
import { About, Contact, Work } from "./sections";
import { Visuals } from "./visuals";
import { useWayDown } from "./way-down";
import { measure, scrollToId } from "../timeline";

const SECTIONS = new Set(["top", "process", "work", "visuals", "video", "images", "3d", "about", "experience", "contact"]);

export function Site() {
  const story = useRef<HTMLDivElement>(null);
  const { way, curtain } = useWayDown();
  useEffect(() => {
    // Section links: honour #name on load and on change.
    const go = (arriving = false) => {
      const id = location.hash.slice(1);
      if (SECTIONS.has(id)) scrollToId(id, arriving);
    };
    requestAnimationFrame(() => {
      measure();
      go(true);
    });
    // The browser makes the history entry for a #link itself, without the state that Next.js keeps on its own
    // entries and needs to come back to one: from a case study it would load the whole site again, and from the
    // keyboard page it would do nothing at all. So every such entry gets this page's state.
    const { state } = window.history;
    const onHash = (e: HashChangeEvent) => {
      if (state && !window.history.state) window.history.replaceState(state, "");
      // Closing a case study can change the hash too (from /work/… back to /#work), but the page
      // underneath hasn't moved: leave the reader where they were.
      if (new URL(e.oldURL).pathname === new URL(e.newURL).pathname) go();
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return (
    <>
      <a className="skip" href="#work">
        Skip to selected work
      </a>
      <main>
        <div className="story" data-story ref={story}>
          <Stage storyRef={story} way={way} />
          <Hero way={way} />
          <Process />
        </div>
        <Work />
        <Visuals />
        <About />
        <Contact />
      </main>
      <Footer />
      <SectionBar />
      <CaseView />
      {curtain}
    </>
  );
}
