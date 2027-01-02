# Adrian Anchelo · Portfolio

@AGENTS.md

Adrian Anchelo's portfolio, for ancheloadrian.com: one static page, plus a page per case
study (`/work/<slug>`, which also opens over the main page) and the keyboard page (`/keyboard`, the CV as a
small game, where Thock falls to when he is hit five times). A lomo-style landing where **Thock**
(an ink-blue creature wearing an Esc keycap as a helmet) stands on
"MEET / ADRIAN!", jumps down to a 3D MacBook as you scroll, and keeps it
company through a walkthrough of one real feature (the Royal Crown Bearings
enquiry list, four chapters × four steps). Then Selected work, Visuals (video, images and 3D,
shown with demos), About, Experience, Contact and case studies.

**Stack**: Next.js 16.5 (App Router, Turbopack, Cache Components) · React 19.3 ·
three.js 0.187 (plain, not React Three Fiber) · Tailwind 4 · TypeScript ·
Node ≥ 20.9. Current version: see `package.json` and `docs/VERSIONS.md`.

## Commands

```bash
npm run dev              # http://localhost:3000 (+ dev-only /dev/posters, /dev/thock, /dev/props, /dev/brand, /dev/film)
npm run check            # tokens in sync + typegen + tsc + eslint: run before finishing
npm run build            # must stay static: "○" before every route
npm run tokens           # design/tokens.json → src/app/tokens.css + src/generated/tokens.ts
npm run posters          # (dev running) re-render poster stills → public/posters/
npm run brand            # (dev running) remake the share card and icons → src/app/
npm run film             # (dev running, needs ffmpeg) render the demo film in Visuals → public/video/
npm run copy             # (server running) read every word on the page: punctuation, third person, no AI, SEO basics
npm run design:frames    # (server running) recapture design/frames/*.png; add words to filter
npm run design:thock     # (dev running) re-render design/characters/thock-sheet.png
npm run design:props     # (dev running) re-render design/3d/props-sheet.png
```

## Map

| Where | What |
| --- | --- |
| `src/app/` | layout (fonts, metadata), page, `work/` (the case studies' pages), `seo.ts`, robots, sitemap, `globals.css` (all styles), generated `tokens.css`, icons and share card, fonts, dev-only pages (`page.dev.tsx`) |
| `src/ui/` | page components; `site.tsx` is the `"use client"` root |
| `src/screens/` | the laptop's HTML screen (960 × 600) and its 16 states |
| `src/scene/` | three.js: `stage.ts` (placement, jump, behaviour, the fall), `thock.ts`, `macbook.ts`, `props.ts`, `lighting.ts` |
| `src/keyboard/` | the keyboard page: `session.ts` (state), `cv.ts` and `words.ts` (its text), `ui/` (React), `world/` (its own three.js scene), `sound.ts`; route and styles in `src/app/keyboard/`, pictures in `public/keyboard/` |
| `src/film.ts` | the demo film, drawn with the same Thock and props (dev-only; the page loads the MP4) |
| `src/timeline.ts` | scroll → story values (`intro`, `hold`, `chapter`, `screenStep`) |
| `src/content.ts` | every word and fact on the main page (the keyboard page takes its facts from here too) |
| `design/` | tokens (source of truth), specs, frames, Thock, 3D notes |
| `docs/` | `VERSIONS.md` (version log), architecture, content rules, testing, decisions |
| `scripts/` | tokens, posters, film, share card and icons, frames, model sheets, copy check, Claude Code hooks |

Read `docs/architecture.md` before structural changes, `docs/scroll-and-3d.md` before touching the scroll
story or 3D, and `docs/keyboard.md` before touching the keyboard page or the five hits.

## House rules

### 1. Every session that changes anything ends with a version entry

Versions are maintained in **`docs/VERSIONS.md`**, newest first. Before you
finish a session in which any file changed (code, styles, content, assets,
design, docs, config, Claude setup), you **must**:

1. Add **one** entry at the top of `docs/VERSIONS.md` (below the intro), in
   exactly this shape:

   ```markdown
   ## <x.y.z> — <YYYY-MM-DD> · <short title of what changed>

   **Type:** major | minor | patch · **Where:** Claude Code session

   ### Summary
   Two to four sentences: what changed for a visitor (or for the project) and why.

   ### Changes
   - **Added** / **Changed** / **Fixed** / **Removed**: one line each, plain words,
     naming the files or areas someone would look for.

   ### Design files
   What you updated in design/ (tokens, specs, frames, Thock sheet), or
   "Design files: No visual change — <why>".

   ### Checks
   Commands run and what you looked at (frames, browsers, sizes).

   ### Known issues and follow-ups
   Anything left undone, or "None".
   ```

2. Set `"version"` in `package.json` to the same number. SemVer for this site:
   **major** = redesign or new structure; **minor** = something new or visibly
   different for a visitor; **patch** = fixes, copy edits, small tweaks, tooling, docs.
3. Write it properly: complete sentences, what and why, no "misc fixes" or
   "updated stuff". Someone who wasn't in the session must be able to understand
   the change and find it.
4. One session, one entry. If you change more after writing it, update that same
   entry (and the bump, if the change is bigger).

Use the **`version-log`** skill. A Stop hook (`scripts/hooks/session-check.mjs`)
refuses to let the session finish until the entry exists and matches
`package.json`.

### 2. Every frontend change is mirrored in the design files

Whenever code changes what a visitor sees or feels (layout, colour, type, copy that
changes a layout, components, motion, responsive behaviour, the 3D scene, Thock,
the laptop screens), update `design/` **in the same session**:

| You changed | Update |
| --- | --- |
| a colour, font, tracking, easing, breakpoint | `design/tokens.json` first, then `npm run tokens` (never edit `tokens.css` / `generated/tokens.ts`) |
| layout, a component, a section | the matching `design/specs/0N-*.md` (with real numbers) |
| motion, the scroll story, Thock's behaviour | `design/specs/06-motion.md` |
| Thock's model, colours, poses | `design/characters/thock.md` + `npm run design:thock` + `npm run posters` + `npm run film` |
| the 3D scene, laptop, props, light, landing or workspace poses | `design/3d/scene.md` + `npm run posters` (props: also `npm run design:props`) |
| the landing's words, colours or a still on the share card | `npm run brand` |
| the demo film's words, cuts or shots | `design/specs/04-sections.md` + `npm run film` |
| the keyboard page, or what hits do to Thock | `design/specs/09-keyboard.md` (hits: `06-motion.md` too) + its frames, `npm run design:frames keyboard thock-falls` (dev running) |
| anything visible | recapture the affected frames: `npm run design:frames <names>`, and look at them |
| a new section or state | add it to `STATES` in `scripts/design-frames.mjs`, the frames table in `design/README.md` |

Then list what you updated under **Design files** in the version entry. If nothing
visible changed, write `Design files: No visual change — <why>`. Use the
**`design-sync`** skill; the **`design-sync-auditor`** subagent can double-check.
The Stop hook also catches frontend changes with no design update.

### 3. Facts come from the CV

`public/cv.pdf` is the only source for roles, dates, employers, education,
skills and contact details. Don't invent metrics, clients or credentials. The
name is **Adrian Anchelo** ("Adrian" in the headline and logo; browser tabs and search results
say "Anchelo Adrian", as he asked). Two things are not on
the CV: Royal Crown Bearings, his own project, and the visuals. He told us he edits and
makes video, makes, edits and enhances images, makes 3D models, and builds
3D websites (no tools, clients or finished work are named until he gives them). The laptop
screens are labelled recreations with sample data, and the film and the pictures of Thock are
labelled demos, never his client work. The keyboard page says what the CV says, in the CV's sentences
(`src/keyboard/cv.ts`): when the CV changes, both places change. Rules: `docs/content.md`;
checker: **`content-guardian`** subagent.

**Voice, for every word on the site** (Adrian, 1 January 2027):

- **Third person**: "Adrian", then "he". Never "I", "my", "we" or "let's", in a button or an alt text either.
  Thock stands beside the words and would seem to be the one speaking.
- **Never mention AI** or an AI tool, for the visuals or for the code, nor what the CV says about them. Say what he
  can do, and nothing about how it is made.
- **Software first**: he is a software engineer, and video, images and 3D are his second priority. They come after
  the software, on the page and in a sentence.

**Punctuation, for every word on the site**: no colon, no em or en dash, no double hyphen.
Rewrite the sentence instead. `npm run copy` lists offenders against all of these but the last rule of the voice;
the **`copy-seo-editor`** subagent fixes the text and the SEO.

### 4. Next.js 16.5 is newer than your training data

Before using any Next.js API, read the bundled guide in
`node_modules/next/dist/docs/` (search `llms.txt`). Notable here: Cache Components
is on; route types come from `next typegen`; Tailwind runs through
`@tailwindcss/turbopack`; dev-only routes use the `page.dev.tsx` extension
(`next.config.ts`). `next dev` maintains blocks in `AGENTS.md`; commit them, don't
remove them. With `npm run dev` running, the **next-devtools** MCP server
(`.mcp.json`) gives you errors, routes and compile issues.

### 5. Keep the 3D, the fallbacks and the feel

- 3D stays plain three.js in `src/scene/`, placed from DOM slots; positions are
  pure functions of scroll so the story plays backwards (only Thock's fall runs on the clock).
- The keyboard page looks like itself: no lime, paper or main page components there, and none of its colours or
  typefaces here. All its styles are inside `.kb`. The five hits stay a secret: no words on the page about them.
- Next.js keeps the page a visitor leaves in memory: every scene has its own canvas and is taken down in the
  effects' cleanup, with everything it did to the document.
- Keep working: no WebGL (poster stills), `prefers-reduced-motion` (cross-fade, no
  idle animation), phones (Thock never covers the laptop's display or text and
  never leaves the panel).
- What stands still on the landing is moved by the browser's scrolling, not by
  script (`--lead`); heights in `svh`, the canvas in `lvh`, never `dvh`. See
  `docs/scroll-and-3d.md`.
- Check phones at their real viewport (390 × 664, 375 × 553), not their screen size.
- After changing Thock, the props, the laptop, the light or the landing/workspace
  poses, run `npm run posters`.
- Lime is the only accent and only marks what's active, clickable or the one thing
  to notice.
- A control is named by the words on it (extra words for screen readers in `.sr-only`,
  not an `aria-label` that says something else), and a finger can hit 44 px of it.
- Client-only code (`window`, `document`, WebGL) runs in effects, never at module
  scope.

### 6. Never hand-edit generated files

`src/app/tokens.css`, `src/generated/*`, `public/posters/*`, `public/video/*`, the icons and share card in
`src/app/`, `design/frames/*`, `design/characters/thock-sheet.png`,
`design/3d/props-sheet.png`: regenerate them with their scripts.

## Definition of done

- [ ] `npm run check` clean, `npm run build` clean and still static.
- [ ] Visible change: frames recaptured (desktop and phone) and looked at; no
      browser console errors.
- [ ] Words changed: `npm run copy` finds nothing.
- [ ] `design/` updated (rule 2), docs updated if behaviour or structure changed.
- [ ] Version entry written and `package.json` bumped (rule 1).
- [ ] Commit only when Adrian asks; then the code, design files and version entry
      go in the same commit.

## Skills and subagents

| Use | When |
| --- | --- |
| skill `version-log` | end of every session with changes |
| skill `design-sync` | after any frontend change |
| skill `frontend-change` | building or changing UI: tokens, classes, responsive, a11y |
| skill `thock-and-3d` | anything in `src/scene/`, Thock, the jump, the laptop, posters |
| skill `content-edit` | copy, facts, projects, CV |
| skill `visual-check` | capturing and reviewing frames |
| agent `design-sync-auditor` | read-only check that design/ matches the session's changes |
| agent `visual-qa` | captures frames and reports visual regressions |
| agent `copy-seo-editor` | improves the text (grammar, punctuation, clarity) and the SEO, and edits the files |
| agent `content-guardian` | checks copy against the CV and content rules |
| agent `three-engineer` | focused work on the 3D stage and Thock |
| agent `a11y-perf-reviewer` | accessibility and performance review of a change |

## Working style

- Read the relevant spec in `design/specs/` before changing a part of the page;
  match its numbers or update them.
- Small steps, checked in the browser as you go (dev server + MCP, or frames).
- Ask Adrian before redesigns, removing sections, or adding dependencies.
