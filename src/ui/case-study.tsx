"use client";

/* The case studies. Each has an address of its own, /work/<slug>, and shows in two ways:
   opened from the page it slides over it, and closing it leaves the reader where they were
   (CaseView); reached any other way (a search result, a shared link, a new tab, a reload) it is
   a page by itself (CasePage, from src/app/work/<slug>/page.tsx). Both draw the same CaseStudy. */
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, type MouseEvent } from "react";
import { casePath, caseProjects, caseStudies, caseTitle, hero, projectLabels, site, type Project } from "../content";
import { Frame } from "./frame";
import { Footer } from "./footer";
import { ArrowSide } from "./shared";

/* eslint-disable @next/next/no-html-link-for-pages -- From a page by itself these are plain links on
   purpose: the browser loads the home page and lands on the section at once. Next's own <Link> would
   keep the page it leaves alive in the document, under the new one. */
const HOME = "/", WORK = "/#work";

/** A click that asks for a new tab or window is the browser's to handle: it gets the page. */
const elsewhere = (e: MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

/** For links to a case study on the page: open it over the page, under its own address.
    Next.js follows the history (usePathname), so nothing is loaded and nothing underneath moves. */
export const openCase = (e: MouseEvent<HTMLAnchorElement>) => {
  if (elsewhere(e)) return;
  e.preventDefault();
  // A #section left in the address would win over the reader's place when they come back to it.
  if (location.hash) window.history.replaceState(null, "", location.pathname);
  window.history.pushState(null, "", e.currentTarget.pathname);
};

type Click = (e: MouseEvent<HTMLAnchorElement>) => void;
/** What both views show. `close` and `turn` take over the links when it is open over the page. */
function CaseStudy({ p, titleId, close, turn }: { p: Project; titleId: string; close?: Click; turn?: Click }) {
  const cs = caseStudies[p.slug];
  const next = caseProjects[(caseProjects.indexOf(p) + 1) % caseProjects.length];
  return (
    <div className="case-in">
      <div className="case-top">
        <a className="logo" href={close ? WORK : HOME} onClick={close}>
          {hero.logo} <b>{hero.badge}</b>
          <span className="sr-only">{close ? ", back to selected work" : ", to the home page"}</span>
        </a>
        <a className="btn" href={WORK} onClick={close}>
          Back to work
        </a>
      </div>
      <p className="project-meta">
        {cs.role}&nbsp;· <span className="whitespace-nowrap">{p.period}</span>
      </p>
      <h1 id={titleId} className="display">{p.title}</h1>
      <p className="lead">{cs.context}</p>
      <Frame p={p} />
      <h2>{projectLabels.contribution}</h2>
      <ul className="did">
        {cs.did.map((d) => (
          <li key={d}>
            <span>{d}</span>
          </li>
        ))}
      </ul>
      <h2>Keywords from the CV</h2>
      <ul className="chips">
        {cs.keywords.map((k) => (
          <li key={k}>{k}</li>
        ))}
      </ul>
      <div className="case-end">
        <a className="btn" href={WORK} onClick={close}>
          Back to work
        </a>
        <a className="btn primary" href={casePath(next.slug)} onClick={turn}>
          On to {next.title}
          <ArrowSide dir="right" />
        </a>
      </div>
    </div>
  );
}

/** Over the page, while the address is a case study's. The button, Escape and the browser's own
    Back all close it, and return to the spot the reader left. */
export function CaseView() {
  const path = usePathname().replace(/\/$/, ""); // some hosts add a slash at the end
  const p = caseProjects.find((x) => casePath(x.slug) === path);
  const view = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (!p) return;
    // Everything under the case study is out of reach (keyboard, screen reader, scrolling)
    // while it is open; the focus moves in, and back to the link that opened it afterwards.
    const opener = document.activeElement;
    const page = document.querySelectorAll<HTMLElement>(".skip, main, .footer, .section-bar");
    page.forEach((el) => (el.inert = true));
    view.current?.focus({ preventScroll: true });
    const overflow = document.body.style.overflow, at = window.scrollY;
    document.body.style.overflow = "hidden";
    document.title = `${caseTitle(p)} · ${site.title}`; // as on its own page
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") window.history.back();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      page.forEach((el) => (el.inert = false));
      document.body.style.overflow = overflow;
      // the browser restores the place it last noted, which can be a few pixels old
      window.scrollTo({ top: at, behavior: "instant" });
      document.title = site.title;
      window.removeEventListener("keydown", onKey);
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, [p]);
  if (!p) return null;
  const close: Click = (e) => {
    if (elsewhere(e)) return;
    e.preventDefault();
    window.history.back();
  };
  // takes this entry's place, so Back still leads to the page and not through every case study
  const turn: Click = (e) => {
    if (elsewhere(e)) return;
    e.preventDefault();
    window.history.replaceState(null, "", e.currentTarget.pathname);
  };
  return (
    <div className="case" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} ref={view} key={p.slug}>
      <CaseStudy p={p} titleId={titleId} close={close} turn={turn} />
    </div>
  );
}

/** A page by itself. */
export function CasePage({ slug }: { slug: string }) {
  const titleId = useId();
  const p = caseProjects.find((x) => x.slug === slug);
  if (!p) return null;
  return (
    <>
      <main>
        <CaseStudy p={p} titleId={titleId} />
      </main>
      <Footer home={HOME} />
    </>
  );
}
