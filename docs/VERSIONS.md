# Versions

The history of the site, newest first. **Every session that changes anything
adds one entry at the top**, written so someone who wasn't there understands
what changed, why, and what to check. `package.json`'s `version` always equals
the newest entry. The format and the version rules are in the `version-log`
skill (`.claude/skills/version-log/SKILL.md`); a Stop hook checks that the entry
exists before a Claude Code session finishes.

Version numbers ([SemVer](https://semver.org)) for a website:

- **Major** (2.0.0): a redesign or a new structure (new landing concept, a
  section removed, a framework change).
- **Minor** (1.1.0): something new a visitor can see or use (a section, a
  chapter, a Thock behaviour, a component), or a visible design change.
- **Patch** (1.0.1): fixes, copy edits, small style tweaks, tooling and docs.

One session, one entry. If a session does several things, it takes the
largest bump among them and lists them all.

---

## 1.5.0 — 2027-01-01 · Thock introduces Adrian, the software comes first, and AI isn't mentioned

**Type:** minor · **Where:** Claude Code session

### Summary
"HI, I'M / ADRIAN!" looked odd to Adrian, because it is Thock who stands on it. The headline is **MEET / ADRIAN!** now, and
every page speaks about Adrian in the third person. He also asked that the site never mentions AI and simply says what
he can do, and reminded us that he is a software engineer first, with 3D, video and images as his second priority. So
every mention of AI is gone, and the software leads everywhere, from the landing's cards to the line in Contact.

### Changes

The landing
- **Changed**: the headline is "MEET / ADRIAN!" (`hero` in `src/content.ts`), on the share card and in its description too.
  It is a little narrower than the old one, so Thock's mitt no longer touches the last letter.
- **Changed**: "Let's talk" is "Say hello".
- **Changed**: the cards start with the software (Design, Frontend, Backend, Delivery) and end with Video, Images and 3D. The
  first screen shows Design, Frontend and Backend; Video used to stand beside Frontend (`src/ui/hero.tsx`).

The words on every page
- **Changed**: about forty sentences, labels and captions from "I" to "Adrian" and "he". "How I build a feature" is "How
  Adrian builds a feature", "What I did" is "What Adrian did", "Let's build something." is "Work with Adrian.", "Write to
  me" is "Send an email", and the keyboard page says "Adrian's CV is hidden under this keyboard".
- **Removed**: everything about AI. The Visuals section, its cards, the skills and the page description say what he can do
  and nothing about how: "Generation" is "Creation", and the film's lime clip is tagged "Created" and "stands for a shot
  that was never filmed".
- **Removed**: what the site repeated from the CV about AI coding tools: a sentence in About, three skills, a line and three
  keywords in the Herth+Buss case study, and the same on the keyboard page (Projects, a group in Skills, Resume, and the CV
  copied as text).
- **Changed**: the line in Contact is "Software first, with the visuals to match.", where the two used to weigh the same.

Layout (`src/app/globals.css`)
- **Changed**: the walkthrough's longer title stands on two balanced lines beside the laptop and stays on one line on
  phones, where it gets a little smaller below 397 px.
- **Changed**: Contact's title gets a little smaller below 334 px, so that it keeps its two lines on the narrowest phones.

Tools and docs
- **Added**: `npm run copy` also reports the first person and any mention of AI. In 1.4.0 it finds 69 places, now none.
- **Added**: the three rules at the top of `docs/content.md` and in `CLAUDE.md`, and why in
  `docs/decisions/0010-third-person.md`. The README, the testing, development and keyboard docs, the backlog and
  `portfolio-variants.md` follow.

### Design files
Updated specs 01, 02, 04, 05 and 08, the notes in `design/tokens.json` (no value changed) and `design/README.md`. Made the
share card again; the icons came out the same and were left alone. Recaptured the 51 frames in which something changed. The
posters, the film and the model sheets were not touched: nothing in the 3D changed, and no word inside the film.

### Checks
`npm run check`, `npm run copy` and `npm run build` clean, every route static. All in headless Chromium.
- **Old and new side by side** at 19 sizes from 320 × 568 to 2560 × 1300: the headline clear of Thock, "Say hello" inside its
  blob, the walkthrough's column whole in the intro and in all four chapters, the laptop's panel as tall as before (within
  1 px), nothing scrolling sideways. The keyboard page's title card at 17 sizes.
- **The production build**: no AI and no first person in any of its 64 pages, scripts and style sheets. All twenty checks
  pass: "Say hello" and the cards lead where they should, a case study opens and closes, all 27 skill keycaps and the three filters on the keyboard
  page answer, the CV copies as text, no console errors.
- Looked at all 51 frames and the share card, and turned the landing's fan through its seven cards on a desktop and a phone.

### Known issues and follow-ups
- **The CV still mentions AI.** `public/cv.pdf`, which people download from the site, says "Used Claude Code and Codex to
  support development, debugging, and code review." and lists them as keywords. Only Adrian can change that file.
- The repository is public, and its README, which also shows on Adrian's GitHub profile, has a section about working with
  Claude Code. It is a guide for whoever works on the site, so it stayed; he may want it somewhere less visible.
- The skills and subagents in `.claude/` are not in the repository. Adrian's own copies of `content-edit`,
  `content-guardian` and `copy-seo-editor` may still ask for the first person; `CLAUDE.md` and `docs/content.md` win.

---

## 1.4.0 — 2027-01-01 · The keyboard portfolio joins the site, and Thock falls to it

**Type:** minor · **Where:** Claude Code session

### Summary
Adrian's isometric keyboard, until now a portfolio of its own on claude.ai, is a page of this site: `/keyboard`, the
CV as a small game. Hit Thock five times on the main page and he loses his balance, falls out of the bottom of the
screen and lands on that keyboard, where visitors walk him over the keys and slam through the seven coloured ones to
open the parts of the CV. Nobody has to play to read it, and nothing on the main page gives the five hits away. On the
way an older bug came to light and is fixed: closing a case study no longer loads the whole site again.

### Changes

The way down
- **Added**: hits on Thock count (`src/scene/stage.ts`, `src/ui/way-down.tsx`). The first two make him cheer and hop as
  before, the third and fourth rock him on his feet, and the fifth knocks him off: he tips over the edge of a boot,
  arms going round, and falls in front of everything. A curtain in the keyboard's blue follows, and on the next page he
  falls onto the space bar with a *thock*. It works on the headline, in the middle of his jump and beside the laptop,
  with a mouse or a finger, and with his still where there is no WebGL.
- **Added**: poses for it (`src/scene/thock.ts`): rocking, losing his balance, falling. The main page's Thock and the
  game's are one model now.
- **Added**: a link to the keyboard page after the headline that only the Tab key and screen readers find
  (`src/ui/hero.tsx`).
- **Fixed**: clicks on Thock did nothing once the page had scrolled by about 20 px, although he was still standing there.

The keyboard page
- **Added**: `/keyboard` (`src/keyboard/`, `src/app/keyboard/`), rebuilt from the artifact in TypeScript and React on the
  site's own three.js: the board, the game with keyboard and touch controls, sounds and music, the light that follows
  the clock in Colombo, the seven sections with Thock beside the text, and the small celebration at the end.
- **Added**: an address for each section (`/keyboard#projects`), so that Back closes it and a link opens it, "Back up to
  the site" to the exact spot the visitor left, a menu where there is no WebGL, and the page in the sitemap.
- **Changed** against the artifact: the CV's text follows the site's punctuation rules (2023 to 2025, no colons); names,
  dates, contact details and keywords come from `src/content.ts`; the first slam no longer stutters; the picture is
  capped at 5 megapixels, like the main page's; small things are easier to read and to hit (the counter, Slam, the
  title card on small and sideways phones). The artifact itself is unchanged.
- **Added**: its colours and two typefaces, M PLUS Rounded 1c and IBM Plex Sans, self-hosted and only loaded there
  (`design/tokens.json`, `src/app/fonts/`), and fifteen pictures of Thock (`public/keyboard/`).

The rest of the site
- **Fixed**: after a click on any section link, closing a case study or pressing Back loaded the whole site again and
  lost the reader's place. The browser's own history entries now carry the state that Next.js needs (`src/ui/site.tsx`).
- **Changed**: the scroll loop rests while the main page waits in memory behind another (`src/timeline.ts`), and the 3D
  gives its graphics memory back at once.

Tools and docs
- **Changed**: `npm run copy` also reads the keyboard page, its seven sections and every word of the game;
  `npm run design:frames` can step the game and Thock's fall by hand, so those frames come out the same every time.
  The session check (`scripts/hooks/session-check.mjs`) counts the keyboard page as frontend.
- **Added**: `docs/keyboard.md` (how it is built, how to change it, what to do when the CV changes) and
  `docs/decisions/0009-keyboard-page.md` (why it is done this way).

### Design files
New: `design/specs/09-keyboard.md` and 34 frames (`*-17-*` to `*-30-*`). Updated: `design/tokens.json` (the keyboard's
palette and typefaces), specs 01, 06, 07 and 08, `design/characters/thock.md` and his model sheet (three new poses),
`design/3d/scene.md` and `design/README.md`. The posters, the film and the older frames were not touched: the main page
looks the same to the pixel (see Checks).

### Checks
`npm run check`, `npm run copy` and `npm run build` clean, every route static. Everything below ran in headless Chromium
with software graphics, the last time on the finished code.
- **The main page before and after**: twelve places on a desktop, on a phone and without WebGL, and the 15 posters. Not one
  pixel differs. Case studies and section links never rebuild the 3D scene.
- **The fall**: on the headline, in the middle of the jump and beside the laptop, on a desktop, a tablet held sideways and
  two phones, with real clicks and taps, and with the still. Looked at frame by frame. Back from the keyboard returns to
  the same pixel, also after a nav link, and a second fall starts a new game.
- **The game**: 83 checks, stepped by hand with real key presses and touches (walking, edges, gaps, slams, hints, history,
  all seven sections, touch, reduced motion, no WebGL, keyboard only, Thock beside the text), and 23 of coming and going,
  sound, and a graphics context that is lost and comes back. 18 more in real time on the production build. All pass
  without console errors.
- **The interface** at 18 sizes from 320 × 568 to 1920 × 1080: nothing overlaps, leaves the screen or is cut. axe finds
  nothing in 28 states; the contrast of all text over the 3D was measured from the picture (5:1 or better).
- **The CV**: every fact and sentence on the page compared with `public/cv.pdf`.
- **Weight**: 164 KB of script before the main page is usable (160 before); the first hit on Thock fetches 168 KB, and
  nothing of the keyboard page is loaded before it.
- Looked at all 34 new frames and at the model sheet.

### Known issues and follow-ups
- Not yet played on a real phone or a computer with a graphics card, and not yet heard: this was checked step by step
  in a browser without either.
- The pictures of Thock on the keyboard page came with the artifact. No script here makes them, so they don't follow if
  his look changes.
- Shared links to `/keyboard` show the site's card.
- The CV's facts now live in two files, the short version in `src/content.ts` and the full one in `src/keyboard/cv.ts`.
- `.claude/` and `.mcp.json`, which CLAUDE.md and the README describe, are not in the repository, so the skills,
  subagents and hooks were not available in this session.

---

## 1.3.0 — 2027-01-01 · Visuals, case study pages, even spacing and cleaner text

**Type:** minor · **Where:** Claude Code session, in two rounds with Adrian's review in between

### Summary
Adrian told us he also generates, edits and enhances images and makes 3D models with AI, and builds
3D websites, so the Video section is now **Visuals**, with a block and something to try for each.
Every case study has a page of its own for search engines and still opens over the site as before,
and the site knows its address, ancheloadrian.com. Everything he pointed at is fixed (the black "dev"
badge, the ESC print on Thock's helmet, the uneven gaps, the tagline, the hole beside the film), and
every screen was checked on desktop, tablet and phone. The text was gone over for grammar and no
longer uses colons, long dashes or double hyphens, and a new subagent, `copy-seo-editor`, looks after
that and the SEO.

### Changes

What Adrian pointed out
- **Fixed**: the "dev" badge by the logo was ink in the header and in the case studies and lime only
  in the footer, because lime was set as an exception for the footer. It is lime everywhere now
  (`.logo b` in `src/app/globals.css`).
- **Fixed**: the ESC legend on top of Thock's helmet was drawn 20% wider than its own texture, so it
  ran from edge to edge and lost the back of its E. It is about half as wide as the key and
  centred, as in his portrait still. The word's width now sets its size, so no font can make it
  overflow (`legendTexture()` in `src/scene/thock.ts`). The print on the helmet's front edge no
  longer shows at the same time, in the film either (`fadeLegends()`).
- **Fixed**: the blank between sections. At 1440 px it was 279 px around Video and 246 before
  Contact, but 94 before Experience; on phones 143 and 51. A section's padding, its last row's and
  the next section's added up. Three spacing tokens now do the whole page after the walkthrough
  (`--space-section`, `--space-title`, `--space-row`), and every section break measures the same
  (96 px on a desktop, 67 on a phone, within 3 px).
- **Fixed**: the landing's tagline looked odd. It hung over Thock's head in three lines set so tight
  that they touched, and it broke "software / engineer" in two. It is two lines now, on the same left
  edge as the logo and "HI". "Let's talk" moved a little, clear of his waving mitt.
- **Fixed**: the hole between the introduction and "Video" beside the film (made in the first round).
  They are one block, level with the middle of the film.

Case studies and the site's address
- **Added**: a page for each case study (`/work/herth-buss`, `/work/vouch-sales`, `/work/brainsafe`),
  with its own title, description, share card and breadcrumb. Opened from the page they still slide
  over it, and Back, Escape and "Back to work" still return to the same spot; a search result, a
  shared link, a new tab or a reload gets the page (`src/ui/case-study.tsx`, `src/app/work/`). Why it
  is built this way: `docs/decisions/0008-case-study-pages.md`.
- **Changed**: the address is `https://ancheloadrian.com` (`site.url` in `src/content.ts`), for the
  canonical links, the sitemap and the share image. `NEXT_PUBLIC_SITE_URL` is gone.
- **Changed**: browser tabs and search results say "Anchelo Adrian" and nothing more, as Adrian asked.
  The page and the CV say "Adrian Anchelo", and the structured data says both are the same person.

Visuals (new facts from Adrian; none of it is on the CV)
- **Added**: the Visuals section (`src/ui/visuals.tsx`, `#visuals`) in place of Video. Video keeps
  its editing desk; Images and 3D each have two pictures to slide between, a poor snapshot against
  the finished picture and Thock's mesh against the finished model (`src/ui/compare.tsx`). The
  pictures come from the site's own scene code (`npm run posters`) and are labelled demos, like the
  film; Adrian is happy with them for now. Why one section, and why demos:
  `docs/decisions/0007-visuals-section.md`.
- **Added**: landing cards for Images and 3D, with a picture and a cube as their objects. The fan has
  seven cards and still opens on Frontend between Video and Backend.
- **Changed**: About's last paragraph, the skills group, Contact's line, the footer note and the page
  description cover video, images, 3D models and 3D websites.

Every screen, checked and fixed
- **Fixed**: long jumps (a nav link, a landing card, "Skip to work") raced through the whole 3D story
  for 1.4 seconds, although they were meant to land at once. They do now, and so does arriving at an
  address like `/#work` (`scrollToId()` in `src/timeline.ts`).
- **Changed**: the laptop stands in the middle of its panel during the chapters. It hung low, with twice
  as much blank above it as below (`src/scene/stage.ts`).
- **Changed**: About's skills sit beside the text on wide screens. On tablets held sideways the text runs
  in two columns over the cards. Both had a hole beside the text.
- **Fixed**, tablets held sideways: the email address and the LinkedIn link broke in the middle of a
  word; the contact cards are 2 × 2 there.
- **Fixed**, phones: the walkthrough's text no longer sits on the steps bar, and the bar no longer moves
  in the Backend chapter on narrow phones; tall phones no longer leave 198 px of blank under the
  walkthrough; a project's years no longer break apart; paragraphs no longer end on a single word.
- **Fixed**, phones held sideways: the landing's cards showed half a sentence at the edge of the screen
  (names only now), and their arrows sat under the cards.
- **Fixed**: the clips on the film's timeline had half-hidden lettering under their tags. They show the
  picture only, because the titles have a track of their own.
- **Fixed**: scrolling a phone with a finger that starts on the film's timeline made the playhead
  jump. Dragging now waits for a sideways move (`useSideDrag` in `src/ui/shared.tsx`), and the
  pictures to compare use the same code.
- **Fixed**: when a phone refuses to start the film (saving power, say), its clock went to 0 while the
  picture stayed at second 6. The playhead now waits with the picture.
- **Fixed**: About's lime highlighter covered the tails of the letters on the line above.

Text and SEO
- **Changed**: about fifty sentences, labels and descriptions (`src/content.ts`), for grammar, clarity
  and the new punctuation rule. Years read "2023 to 2025", the time "9.41 am", the film's clock
  "6 of 9 seconds". The rule is in `docs/content.md` and `CLAUDE.md`. Code on the laptop's screen
  keeps its syntax.
- **Added**: structured data about Adrian (profile page, job, degree, skills, LinkedIn; no email or
  phone) and the case studies, `/robots.txt`, `/sitemap.xml` and canonical links. The description is
  short enough to show whole in search results (156 characters, it was 175).
- **Fixed**: the line under a section's title was part of the heading, so search engines and screen
  readers got "Selected workOne site I built…". It is a paragraph of its own now (`BandHead`).
- **Fixed**: the three "Read the case study" links sounded the same to a screen reader; each now ends
  with its project's name.
- **Added**: the `copy-seo-editor` subagent (`.claude/agents/`) and `npm run copy`, which reads every
  word on the running site and checks every page's title, description, headings, canonical link and
  share image. It found 46 problems before this version and finds none now.

Tools and docs
- **Added**: `GPU=1` in front of the capture scripts draws on the graphics card, many times faster than
  in software (`scripts/lib/browser.mjs`, `docs/development.md`).
- **Fixed**: the steps for a static export (`docs/deployment.md`) are complete again and were tried.
- **Changed**: CLAUDE.md, the README, the skills, the subagents and the docs know about Visuals, the case
  studies' pages, the address, the spacing tokens and the punctuation rule. The footer has no year to
  keep up to date.

### Design files
Updated `design/tokens.json` (three spacing tokens, where lime is used), specs 01, 02 and 04 to 08,
`design/characters/thock.md`, `design/3d/scene.md` and `design/README.md`. Re-rendered the posters,
the film, Thock's sheet, the props sheet, the share card and the icons. Recaptured every frame;
`*-14-visuals` replaces `*-14-video`, and `*-15-images-3d` and `*-16-case-page` are new.

### Checks
`npm run check`, `npm run copy` and `npm run build` clean, every route static; a static export built
and served too. Looked at all 45 frames, and at the whole site at 1512 × 755 (Adrian's window), 1440,
1920, tablets both ways and four phones, one of them sideways. Measured the gap between every two
sections at seven sizes, and that the walkthrough and the nav fit at 21 sizes from 320 × 568 to
2560 × 1300. In the production build: 23 checks of the case studies (over the page and as pages, Back,
Forward, Escape, reload, new tab, without scripts), 19 of navigation and buttons, 19 of the pictures and
the film with a mouse, a finger and the keyboard, all passing; unknown addresses answer 404; no console
errors, also when the case study checks were run a dozen times on a busy machine; axe finds nothing at eight places on phone and desktop sizes; 160 KB of script before the page is
usable (157 before). The text was checked against the CV line by line. All in Chrome on a Mac; the
frames were drawn with `GPU=1`, because the computer was busy.

### Known issues and follow-ups
- Put the site on ancheloadrian.com, with `www` leading to it, then add it to Google Search Console
  (`docs/deployment.md`).
- The CV mentions none of the visuals.
- The new blocks make the page about 1,400 px longer on phones. On a desktop it is a little shorter
  than before.
- Not yet seen on a real phone or tablet.
- Royal Crown Bearings: confirm with the client that the project may be shown.

---

## 1.2.0 — 2026-12-31 · Video joins the site, and a clapperboard replaces the ring

**Type:** minor · **Where:** claude.ai chat, delivered as a zip and a patch on 1.1.0; the page on claude.ai was updated from the same source

### Summary
Adrian told us he also edits video and generates it, and asked for that on the landing's
cards and wherever it fits. He also asked what the ring on the landing was for. It was a
ball bearing, a nod to the walkthrough's project that nobody could read, so a clapperboard
takes its place. Video gets a card, a section with a short demo film, and a few plain
mentions. He asked for a usability rating too; the test behind it turned up real problems,
which are fixed here.

### Changes

Video (a new fact from Adrian; it is not on the CV)
- **Added**: a Video card on the landing. The fan now has five cards and opens with Video,
  Frontend and Backend in view; the Video card leads to `#video` (`src/ui/hero.tsx`).
- **Added**: the Video section after Selected work (`src/ui/video.tsx`): what editing and
  generation are, and a small editing desk with a nine-second film and its timeline. The
  film plays while it is on screen; it can be paused, and its playhead can be dragged or
  moved with the arrow keys.
- **Added**: the film itself, a labelled demo starring Thock (`src/film.ts`, `/dev/film`,
  `npm run film` → `public/video/`). It is a stand-in until Adrian picks clips of his own;
  why, in `docs/decisions/0006-demo-film.md`.
- **Added**: a line in About, a Video group in the skills, "Software, video, or both." in
  Contact, and video in the page description. The headline and job title stay about software.

3D props
- **Changed**: the ring (a ball bearing) is a clapperboard with a lime play mark. It sways and
  claps, taking turns with the cursor's clicks (`makeClapper()` in `src/scene/props.ts`). The
  bearing's code and still are gone; the share card shows the clapperboard.
- **Added**: a frame of film as the Video card's object.

Usability
- **Fixed**: on phones the names on the landing's side cards were off the screen. They now
  sit on the half that shows.
- **Fixed**: on phones "Let's talk" covered the feet of "ADRIAN!".
- **Added**: an arrow on the centre card, so it looks like the way in that it is.
- **Changed**: the walkthrough is one screen shorter on a desktop and most of one on a phone
  (130vh and 115vh a chapter, a shorter tail).
- **Changed**: small controls keep their size but can be hit over at least 44 px with a
  finger: nav, tabs, Top and Skip, contact buttons, logo. Footer links are 45 px tall (they
  were 23).
- **Fixed**: the "Skip to selected work" link never showed when it had the keyboard's focus.
- **Fixed**: some buttons were announced with words that weren't on them ("Skip to selected
  work" on "Skip to work"), which breaks voice control. Names now come from the visible words.
- **Fixed**: the landing and the walkthrough were outside `main`, and headings skipped levels.
- **Changed**: skills are in six groups that fill two rows (Identity and Integration share one).
- **Changed**: the Herth+Buss case study says "online store", because "e-commerce" broke
  across two lines after the "e-" on phones.

Also
- **Changed**: CLAUDE.md, the skills, the subagents, the Stop hook (it counts `public/video/` as
  frontend) and the docs know about video, the film and the new rules for names and targets.

### Design files
Updated `design/tokens.json` (descriptions only), specs 01, 02 and 04–08, `design/3d/scene.md`,
`design/characters/thock.md` and `design/README.md`. Re-rendered `design/3d/props-sheet.png` and
`design/characters/thock-sheet.png` (one new face, "Puzzled"), the posters and the share card.
Recaptured every frame and added `desktop-14-video` and `phone-14-video`.

### Checks
`npm run check` and `npm run build` clean (static `/`). Looked at every frame and at the whole
scroll sequence at 1440 × 900 and 390 × 664; the landing at eight sizes, the Video section at
eight, the walkthrough's fit at 17 and the nav at 13. Tried the film with a mouse, a finger and
the keyboard, with reduced motion, after a jump from its card, and after scrolling away and back.
Re-ran the tests for case studies, the section bar, swiping, tabs and jumps, tapping Thock, a lost
graphics context and slow devices. axe finds no problems on the landing, in the walkthrough, in
About and in a case study, on phone and desktop sizes (1.1.0 had three kinds); Lighthouse:
accessibility 100, SEO 100, largest paint 0.9 s on a simulated phone, no layout shift. All in Chrome
with software graphics, so smoothness and a real phone are still unchecked.

### Known issues and follow-ups
- Adrian: two or three clips of your own for the Video section, and the tools you want named.
- The CV doesn't mention video yet.
- The walkthrough is still about seven screens of scrolling, which is long.
- Not yet seen on a real phone, nor used by someone who doesn't know it (`docs/backlog.md`).
- Royal Crown Bearings: confirm with the client that the project may be shown.

---

## 1.1.0 — 2026-12-30 · Smoother story, a phone layout that fits, better props and copy

**Type:** minor · **Where:** claude.ai chat, delivered as a zip and a patch on 1.0.0; the page on claude.ai was updated from the same source

### Summary
Adrian asked for a check of the animation flow, the UI and UX (mainly on phones), the
content, and the rotating cursor and ring. The audit used phones' real viewports
(390 × 664 in Safari with its bars showing, not 390 × 844) and found that the
walkthrough didn't fit them, nor common laptop windows and tablets. The layout,
the scroll sync, both props and much of the copy were reworked, and the page now
loads about half the JavaScript before it is usable.

### Changes

3D props
- **Fixed**: the lime cursor flickered (its rim and body shared a plane) and
  vanished edge-on once per turn. It is now one rounded slab, lime face and ink
  rim, that sways and every few seconds clicks (`src/scene/props.ts`).
- **Fixed**: the bearing spun like a coin and turned into a grey tube. It now faces
  the visitor and precesses slowly while its balls roll round in a lime cage.
- **Changed**: the chapter-card objects are white and ink with lime details, so they
  show on the lime card; Frontend is `</>` brackets instead of a second cursor; the
  paper plane has thickness. Both landing props are larger.

Animation flow and smoothness
- **Fixed**: on phones Thock and the props trailed the page while scrolling. The 3D
  layer now scrolls with the page until he takes off (`--lead`, `src/timeline.ts`,
  `src/scene/stage.ts`), and the scene never draws from the previous frame's scroll.
- **Fixed**: the page and the canvas resized while a phone's browser bars slid away
  (`dvh`). Heights are `svh`, the canvas `lvh`, and resizes happen inside a frame.
- **Fixed**: the walkthrough's copy jumped up and down as chapters changed; all
  chapters now share one cell and cross-fade in place.
- **Fixed**: after a jump straight to a chapter on a phone, the laptop's close-up
  spilled out of its panel; the camera now waits for Thock to land, then eases in.
- **Changed**: three.js loads after the page has painted, as its own chunk (first
  load ≈ 305 → 158 KB gzip); the scene is built in short steps and its shaders are
  compiled ahead. A device that can't keep up gets a softer picture instead of
  dropped frames, and the 3D comes back if the browser drops its graphics context.
- **Added**: sections after the walkthrough rise into place with the scroll (CSS view
  timelines, no script).

Phones, tablets and small laptops
- **Fixed**: on phones Thock was cut off by the panel, the tabs and nav pills were cut
  at the edge and the demo note was clipped. Phones and upright tablets now get the
  laptop on top and a fixed block of copy under it that always fits, with a
  close-up of the display and Thock in front of it.
- **Fixed**: the walkthrough's column overflowed at 1366 × 657, 1280 × 593, 1024 × 768
  and 768 × 1024. Its sizes now follow the screen's height too. Phones on their
  side have a layout of their own.
- **Added**: before the first chapter, an intro says what the walkthrough is and lists
  the four layers. Phones used to start without a word of context.
- **Added**: a section bar that slides in when you scroll up after the walkthrough
  (`src/ui/section-bar.tsx`).
- **Added**: swipe the landing's cards; tap or click Thock and he cheers; a press
  effect on every button. Hover colours no longer stick after a tap.
- **Fixed**: closing a case study returns to where you were (it used to jump to the
  top of the list), and its way back stays in view. It ends with "Next: …".

Content (all from the CV unless noted)
- **Changed**: project diagrams are redrawn as readable boxes that re-flow on phones
  (some of the text was under 6 px), from data in `src/content.ts`. Captions replace the
  corner labels, which covered the picture.
- **Changed**: "The problem" is "The brief" (three of the four weren't problems). The
  intro to Selected work no longer says all four projects are on the CV: Royal
  Crown Bearings isn't.
- **Changed**: shorter chapter summaries; "dimensions in mono" is plain English now.
- **Added**: two or three points per role in Experience; a third About paragraph
  (stakeholders, technical risks, Claude Code and Codex); the local time in Colombo.
- **Added**: "Write to me" and "Call" buttons beside Copy in Contact.
- **Fixed**: About's highlights were light grey (3.1:1, too faint on phones); they are
  a lime highlighter now.
- **Removed**: `heroStatement` and `profile.initials`, which nothing used.

Also
- **Added**: favicon, app icons and a share card with Thock (`npm run brand`), with
  Open Graph and Twitter tags; `NEXT_PUBLIC_SITE_URL` for the site's address. The
  missing favicon was a 404 on every page load.
- **Added**: arrow keys, Home and End on the chapter tabs; focus moves into a case
  study and back to its link; the page behind it is inert.
- **Added**: `npm run design:props` and the dev-only pages `/dev/props` and `/dev/brand`;
  `scripts/thock-sheet.mjs` became `scripts/sheets.mjs`.
- **Changed**: `npm run design:frames` waits for the scene to settle, freezes the clock
  (About shows the time) and saves 256-colour PNGs, so recaptures are repeatable and small.
- **Changed**: CLAUDE.md, the skills, the subagents and the Stop hook know about the
  new scripts, layouts and rules (the hook now also counts `src/timeline.ts` as
  frontend).

### Design files
Updated `design/tokens.json` (`layout.stackedBreakpoint`; lime may also mark the one
thing to notice), specs 01–08, `design/3d/scene.md`, `design/characters/thock.md` and
`design/README.md`. Created `design/3d/props-sheet.png`. Re-rendered the prop and card
posters. Recaptured every frame: the phone is now 390 × 664, and there are new sets
for a short laptop window, an upright tablet, a short phone and a phone on its side,
plus the section bar.

### Checks
`npm run check` and `npm run build` clean (static `/`). Measured that the walkthrough
fits in every chapter at 17 sizes from 320 × 568 to 1920 × 1080, and the nav at 15.
Looked at every frame, the whole scroll sequence at 1440 × 900 and 390 × 664, reduced
motion and no WebGL. Tested tabs, Top, Skip, nav links, swipes, taps on Thock, case
studies (button, Escape, Back, direct link), a lost and restored graphics context and
the resolution fallback. All of it in Chrome with software graphics, so not on a real
phone.

### Known issues and follow-ups
- Not yet seen on a real iPhone or a mid-range Android phone (`docs/backlog.md`).
- Set `NEXT_PUBLIC_SITE_URL` before deploying anywhere but Vercel; robots.txt and a
  sitemap still wait for a domain.
- Royal Crown Bearings: confirm with the client that the project may be shown.

---

## 1.0.0 — 2026-12-04 · Next.js port and Claude Code setup

**Type:** major · **Where:** claude.ai chat, delivered as a zip for local development

### Summary
The portfolio moves from a claude.ai artifact to a Next.js 16.5 project that
Adrian develops locally with Claude Code. The site looks and behaves the same;
around it come design files, docs, scripts, and a Claude Code setup (CLAUDE.md,
skills, subagents, hooks, the Next.js MCP server).

### Changes
- **Added**: Next.js 16.5 App Router project (Turbopack, Cache Components, Tailwind 4
  through `@tailwindcss/turbopack`), React 19.3, three.js 0.187.
- **Added**: self-hosted fonts through `next/font/local` (Host Grotesk and
  JetBrains Mono variable, OFL licences beside the files), so builds need no network.
- **Added**: design tokens pipeline: `design/tokens.json` → `npm run tokens` →
  `src/app/tokens.css` and `src/generated/tokens.ts` (page colours, Thock's
  colours, laptop-screen colours, fonts, tracking, easing, layout).
- **Added**: scripts: `posters` (renders the poster stills from the scene code via
  the dev-only page `/dev/posters`), `design:frames` (reference screenshots),
  `design:thock` (Thock's model sheet from `/dev/thock`), `tokens`, `check`.
- **Added**: `design/` (tokens, 8 specs, 3D notes, Thock's bible and model sheet,
  28 reference frames) and `docs/` (this log, architecture, development, content,
  scroll and 3D, testing, accessibility, performance, deployment, decisions, backlog).
- **Added**: `CLAUDE.md`, `.claude/skills/*`, `.claude/agents/*`,
  `.claude/settings.json` (SessionStart and Stop hooks, permissions), `.mcp.json`
  (next-devtools).
- **Changed**: the CV is a normal download link (`/cv.pdf`, saved as
  `Adrian-Anchelo-CV.pdf`); it now shows in the nav and the contact card everywhere
  (the artifact only showed it where its downloads capability existed).
- **Changed**: poster stills moved to `public/posters/`; the workspace screen
  quad is imported at build time instead of fetched.
- **Changed**: `text-ink-muted` utility renamed `text-muted` (matches the token name).
- **Fixed**: after a long jump past the walkthrough (a link to `#work`, say),
  the 3D layer kept its last frame (Thock on the headline) over "Selected work"
  on phones. The layer now hides while the story is out of view and returns
  with the first fresh frame.
- **Fixed**: React's dev warning "The result of getServerSnapshot should be cached"
  from `useTimelineSlice` (`src/ui/shared.tsx`); the server snapshot now uses the
  same cached read.
- **Removed**: the artifact-only build (esbuild prerender, downloads capability),
  the head generators and head data (history only; see 0.2.0–0.3.0).

### Design files
Created: `design/tokens.json`, `design/specs/01–08`, `design/3d/scene.md`,
`design/characters/thock.md`, `design/characters/thock-sheet.png`, all frames in
`design/frames/`.

### Checks
`npm run check` (tokens in sync, `next typegen` + `tsc`, ESLint) clean;
`npm run build` clean (static `/`); frames captured at 1440 × 900 and 390 × 844,
plus no-WebGL and reduced-motion variants; jump, workspace and chapters compared
against the artifact.

### Known issues and follow-ups
- About's soft highlights are 3.1:1 at 22 px on phones (see
  `design/specs/08-accessibility.md`).
- No favicon, Open Graph image, sitemap or robots file yet (`docs/backlog.md`).
- Royal Crown Bearings: confirm with the client that the project may be shown.

---

## 0.4.0 — 2026-12-04 · Thock replaces the head; the name is Adrian

**Type:** minor · **Where:** claude.ai artifact

### Summary
Adrian asked for Thock, the character from his keyboard portfolio, instead of a
3D head of himself, and for the name Adrian.

### Changes
- **Added**: Thock built in code from the keyboard portfolio's model (same parts,
  sizes, colours) with the portrait still's face: near-black pupils with two
  catchlights, open pink smile. A small "ESC" front print so the keycap reads face on.
- **Added**: he stands on the cap line of "ADRIAN!", follows the pointer, waves;
  the scroll scrubs a jump (crouch, launch, cartwheel, fall, land) to the
  laptop; he hops and reaches at each step and waves at chapter ends; on phones
  he moves to the laptop's front corner when the camera pushes in.
- **Changed**: "Adrian Anchelo" everywhere (headline "ADRIAN!", logo "adrian",
  titles, footer, CV file name); the second headline line is indented on phones.
- **Removed**: the 3D head and its 2.4 MB data file.

---

## 0.3.0 — 2026-12-04 · A rounder, cuter head

**Type:** minor · **Where:** claude.ai artifact

- **Changed**: the head (third version) after Adrian found the second one ugly:
  round face, small smile, smaller eyes, more realistic hair, closer to his Snap
  avatar.

---

## 0.2.0 — 2026-12-04 · Snap hairstyle, a realistic MacBook, jump buttons

**Type:** minor · **Where:** claude.ai artifact

- **Changed**: the head (second version) with the Snap avatar's hairstyle and
  face shape.
- **Changed**: the laptop rebuilt as a realistic Space Gray MacBook Pro–style
  model (legended keyboard, grilles, trackpad, ports, hinge, glass display with
  notch and glare).
- **Added**: "Back to top" and "Skip to work" under the chapter copy.

---

## 0.1.0 — 2026-12-04 · First version: lomo landing, 3D head, MacBook

**Type:** initial · **Where:** claude.ai artifact

- **Added**: the landing composed like the lomo reference (nav pills, tagline,
  giant two-line greeting, Let's talk blob, floating bearing and cursor, dashed
  rings, chapter fan) in Host Grotesk 800; a 3D head; the scroll walkthrough of
  the Royal Crown Bearings enquiry list on a MacBook (four chapters, sixteen
  screen states); Selected work, About, Experience, Contact, case studies.
- Built as a claude.ai artifact: React 19 prerendered to HTML, three.js r187,
  esbuild, Tailwind 4; poster stills for no-WebGL.
