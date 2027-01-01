# Architecture

## Stack

| Piece | Version | Notes |
| --- | --- | --- |
| Next.js | 16.5 (App Router, Turbopack) | `cacheComponents` and `partialPrefetching` on (create-next-app defaults); the page is fully static |
| React | 19.3 | |
| three.js | 0.187 | plain three, no React Three Fiber (see decisions/0002) |
| Tailwind CSS | 4.3 via `@tailwindcss/turbopack` | most styling is hand-written CSS classes in `globals.css`; utilities for small layout bits |
| TypeScript | 5 | strict |
| Fonts | Host Grotesk, JetBrains Mono (variable, self-hosted) | `next/font/local` in `src/app/layout.tsx`; the keyboard page adds M PLUS Rounded 1c and IBM Plex Sans in `src/app/keyboard/page.tsx` |
| Scripts | Node ≥ 20.9, Playwright, sharp | posters, frames, tokens, hooks; `npm run film` also needs ffmpeg |

## Folders

```
src/
  app/
    layout.tsx        root layout: fonts, metadata, <html data-scene>
    page.tsx          the home page: renders <Site /> and its structured data
    work/<slug>/page.tsx   a case study on its own page; work/case.tsx does the work for all of them
    keyboard/page.tsx, keyboard.css   the keyboard page's route and all its styles (inside .kb)
    seo.ts            Adrian in schema.org's words, and the helper that writes structured data
    robots.ts, sitemap.ts   /robots.txt and /sitemap.xml
    globals.css       the styles of every other page (imports tokens.css)
    tokens.css        GENERATED from design/tokens.json
    favicon.ico, icon.png, apple-icon.png, opengraph-image.png   GENERATED; Next.js links them by name
    fonts/            woff2 + OFL licences
    dev/posters/page.dev.tsx   dev-only: renders the poster stills
    dev/thock/page.dev.tsx     dev-only: Thock's model sheet
    dev/props/page.dev.tsx     dev-only: the props sheet
    dev/brand/page.dev.tsx     dev-only: the share card and the icon
    dev/film/page.dev.tsx      dev-only: the demo film, live
  ui/                 the page's React components
    site.tsx          "use client" root: skip link, main (story = stage + hero + process, then the sections), footer, section bar, case view
    hero.tsx          landing screen
    process.tsx       walkthrough + <Stage> (mounts the WebGL stage) + no-WebGL workspace
    sections.tsx      Work, About, Contact
    case-study.tsx    a case study, over the page (CaseView) and as a page (CasePage)
    frame.tsx         the picture on a project row or a case study
    footer.tsx        the footer, for the home page and the case studies' pages
    visuals.tsx       Visuals: Video, Images and 3D, each a frame with something to try and its text
    video.tsx         the editing desk (the demo film with its timeline)
    compare.tsx       two pictures of the same thing and the handle between them
    section-bar.tsx   the section links that slide in on scroll-up after the walkthrough
    way-down.tsx      counts the hits on Thock and leads to the keyboard page behind a curtain
    local-time.ts     the time in Colombo, on both pages
    diagrams.tsx      draws a project's diagram from data in content.ts
    shared.tsx        icons, BandHead (a section's title), CV link, Copy button, FitBox, useSideDrag, useStoryState
  screens/            the laptop's HTML screen (960 × 600) and its states
  scene/              three.js: stage (placement, timeline, behaviour), thock, macbook, props, lighting, projection, fonts
  keyboard/           the keyboard page: session, CV, words, sound, ui/ (React), world/ (its 3D); see keyboard.md
  timeline.ts         measures the layout, turns scroll into story values, scroll helpers
  content.ts          every word and fact on the main page; the keyboard page takes its facts from here too
  posters.ts          renders poster stills (used by /dev/posters)
  film.ts             draws the demo film (used by /dev/film; never in the page)
  generated/          GENERATED: tokens.ts, poster-work-quad.json
public/
  cv.pdf              the CV served at /cv.pdf
  posters/            poster stills (WebP), written by npm run posters
  keyboard/           the keyboard page's pictures of Thock (WebP), from the artifact it began as
  video/              the demo film, its poster and the small frames on its timeline, written by npm run film
scripts/              tokens, posters, film, share card and icons, design frames, model sheets, copy check, Claude Code hooks
design/               tokens, specs, frames, Thock, 3D notes
docs/                 this folder
.claude/              Claude Code skills, subagents, settings (hooks, permissions)
```

## How the page works

1. **Server**: Next prerenders `/` at build time. `page.tsx` renders `<Site />`, a
   client component, so its HTML is in the static page and React hydrates it.
   There is no data fetching and no server code at runtime.
2. **Layout measurement**: `src/timeline.ts` measures the landing slots
   (`data-slot`), the walkthrough segments (`data-segment`) and the panel, and on
   every animation frame turns `scrollY` into story values (`intro`, `hold`,
   `chapter`, `active`, `screenChapter`, `screenStep`). Components subscribe with
   `useStoryState()` (`useSyncExternalStore`).
3. **Stage**: after the page has painted, `<Stage>` in `process.tsx` loads three.js
   and the scene (`import("../scene/stage")`, their own chunk) and calls
   `createStage()`. It builds the scene in short steps, compiles the shaders, then
   runs a `requestAnimationFrame` loop that places Thock, the laptop and props from
   the measured layout, and positions the laptop's HTML screen with a CSS
   `matrix3d`. `<Stage>` sets `html[data-scene]`: `loading` (posters), `live`, or
   `static` (no WebGL, or the browser took the graphics context back; when it
   returns, `<Stage>` builds a fresh stage).
4. **Laptop screen**: `src/screens/Screen` renders the current state as normal
   HTML inside the stage (and inside the poster workspace without WebGL).
5. **Visuals**: the film on the editing desk is a plain `<video>`, fetched when the section
   is about a screen away. `video.tsx` keeps the timeline in step with it through one CSS
   variable, `--t` (the time in seconds); every clip and the playhead are placed from it.
6. **Case studies** have addresses of their own, `/work/<slug>`. A click on the home page calls
   `openCase()`, which puts the address in the browser's history without loading anything;
   `CaseView` sees it (`usePathname`) and draws the case study over the page, which stays as it is
   underneath. Everything else (a search result, a new tab, a reload) gets the static page. Why
   it is done this way: `decisions/0008-case-study-pages.md`.
7. **Search engines**: everything is in the prerendered HTML. The pages add their structured data
   (built from `content.ts`) and canonical links, `robots.ts` and `sitemap.ts` make `/robots.txt` and
   `/sitemap.xml`, all on `site.url`.
8. **Fallbacks**: no WebGL → posters + pinned screen; reduced motion → no jump,
   cross-fade, no idle animation.
9. **The keyboard page** (`/keyboard`) is a static page with a game in it. Five hits on Thock lead there by a soft
   navigation, so the document stays the same and the main page waits in memory, hidden, with its effects cleaned
   up and its 3D taken down. Whatever one page does to the document or the graphics card, it undoes when it is
   hidden. How it works: `keyboard.md`; why: `decisions/0009-keyboard-page.md`.

## Generated files (never edit by hand)

| File | Made by | From |
| --- | --- | --- |
| `src/app/tokens.css`, `src/generated/tokens.ts` | `npm run tokens` | `design/tokens.json` |
| `public/posters/*.webp`, `src/generated/poster-work-quad.json` | `npm run posters` | `src/posters.ts` + scene code |
| `public/video/*` | `npm run film` | `src/film.ts`, `video.film` in `src/content.ts` |
| `src/app/favicon.ico`, `icon.png`, `apple-icon.png`, `opengraph-image.png` | `npm run brand` | `/dev/brand` (built from the posters) |
| `design/frames/*.png` | `npm run design:frames` | the running site |
| `design/characters/thock-sheet.png`, `design/3d/props-sheet.png` | `npm run design:thock`, `npm run design:props` | `/dev/thock`, `/dev/props` |
| `AGENTS.md` (the marked blocks) | `next dev` | Next.js agent rules |
| `.next/`, `next-env.d.ts` | Next.js | – |

## Conventions

- Content lives in `src/content.ts` (the keyboard page's in `src/keyboard/words.ts` and `cv.ts`); components
  don't hard-code copy.
- Colours come from tokens (`var(--ink)`, `bg-paper`, `tokens.color.thock`);
  a new colour starts as a token.
- Landing positions are multiples of `--W`; anything 3D sits in a DOM slot so the
  layout stays the single source of position.
- Client-only code (`window`, `document`, WebGL) runs in effects or event
  handlers, never at module scope, so the server prerender works.
- In CSS, don't set `translate`, `rotate` or `scale` in a rule that also sets
  `transform`: the CSS compiler (Lightning CSS) drops the first one. Use one or the other.
- Hover styles go in `@media (hover: hover)`, so a tap never leaves them on.
- `@/` imports map to `src/`.
