"use client";

/* Dev-only (see next.config.ts): renders the poster stills from the live scene
   code. `npm run posters` opens this page, waits for document.title "ready" and
   saves window.__posters to public/posters/ and src/generated/. */
import { useEffect } from "react";
import { renderPosters } from "@/posters";

let started = false;

export default function PostersPage() {
  useEffect(() => {
    if (started) return; // Strict Mode runs effects twice in dev
    started = true;
    renderPosters()
      .then((r) => {
        (window as unknown as { __posters: unknown }).__posters = r;
        document.title = "ready";
      })
      .catch((e: Error) => {
        document.title = `error: ${e.message}`;
        console.error(e);
      });
  }, []);
  return <p style={{ padding: 24, font: "14px system-ui" }}>Rendering posters…</p>;
}
