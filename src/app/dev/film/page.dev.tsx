"use client";

/* Dev-only (see next.config.ts): the demo film of the Visuals section, drawn live by
   src/film.ts. Open it to watch it on a loop; `npm run film` opens it with ?step, draws it
   frame by frame through window.__film and saves the result to public/video/. */
import { useEffect, useRef } from "react";
import { FILM, createFilm } from "@/film";

let started = false;

export default function FilmPage() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (started || !root.current) return; // Strict Mode runs effects twice in dev
    started = true;
    // the same film every time: Thock's blinks are random
    let seed = 20261231;
    Math.random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    createFilm(root.current)
      .then((film) => {
        (window as unknown as { __film: typeof film }).__film = film;
        document.title = "ready";
        if (new URLSearchParams(location.search).has("step")) return;
        const frames = film.length * film.fps;
        let i = 0;
        window.setInterval(() => film.step(i++ % frames), 1000 / film.fps);
      })
      .catch((e: Error) => {
        document.title = `error: ${e.message}`;
        console.error(e);
      });
  }, []);
  return <div id="film" ref={root} style={{ width: FILM.width, height: FILM.height, fontFamily: "var(--font-sans)" }} />;
}
