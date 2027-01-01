# 02 · Walkthrough ("How Adrian builds a feature")

Frames: [greet](../frames/desktop-03-workspace-greet.png) · [Design](../frames/desktop-04-chapter-design.png) ·
[Frontend](../frames/desktop-05-chapter-frontend.png) · [Backend](../frames/desktop-06-chapter-backend.png) ·
[Delivery](../frames/desktop-07-chapter-delivery.png) · phone: [04](../frames/phone-04-chapter-design.png) ·
[short laptop](../frames/laptop-short-05-chapter-frontend.png) · [tablet](../frames/tablet-07-chapter-delivery.png) ·
[short phone](../frames/phone-short-06-chapter-backend.png) · [phone on its side](../frames/phone-landscape-04-chapter-design.png)
Code: `src/ui/process.tsx`, `src/timeline.ts`, `src/content.ts` (`walkthrough`, `chapters`, `feature`, `demoNote`), `src/scene/stage.ts`

## Idea

Look over Adrian's shoulder while one real feature gets built: a buyer adds the
**6000-2RS** bearing to the Royal Crown Bearings enquiry list. Four chapters
(Design, Frontend, Backend & data, Delivery), four steps each. The copy is on
the left; on the right, a pinned panel holds the MacBook whose screen shows the
step, with Thock beside it.

## Before the first chapter

Until the first chapter starts, the copy column shows an **intro** in the same
place a chapter will be, and no tab is selected:

- one paragraph saying what the walkthrough is (`walkthrough.intro`; narrow
  columns get the shorter `introShort`),
- a card, "The four layers", with one line per chapter (`chapter.card`, the same
  words as the landing's cards) where a chapter's detail card will be,
- "Keep scrolling" with a nudging arrow where the steps bar will be.

## Layout: two columns (desktop, laptops, anything held sideways)

- Sticky screen-high grid (`100svh`): columns `0.74fr / 1.26fr`, gap clamp(20px,
  3vw, 56px), side padding `--gut`, max width 1720 px, vertically centred.
- **Copy column** (max 560 px). Its sizes follow the screen's **height** as well
  as its width, so everything fits a 600 px-tall laptop window. Gap between
  blocks: clamp(10px, 1.9vh, 16px).
  - Title "How Adrian builds a feature": `.display`, clamp(28px, min(3.6vw, 6.2vh), 56px), on two
    balanced lines ("How Adrian / builds a feature") at every size.
  - Tabs: one per chapter, 40 px tall pills; selected = lime (`aria-selected`).
    At ≤ 1240 px wide they become four equal columns with short labels.
  - **Chapter cell**: the intro and the four chapters are stacked in one grid
    cell. The cell is as tall as the tallest, so nothing below it moves when the
    chapter changes; the active one fades up, the rest are hidden.
    - Chapter title (`h3`): clamp(24px, min(3vw, 5vh), 44px).
    - Summary: clamp(15px, 1.2vh + 8.5px, 18px), max 54ch. Keep it to about 130
      characters (three lines on a phone).
    - Detail card (radius 18, #efefeb): "The decision" text, a list, or a code
      excerpt (`.detail.code`: #0b0e14 background, JetBrains Mono, 13.5 px or as
      small as 11 px so the longest line fits; narrower than that it wraps). Keep the four
      about the same height: list items one line, the decision three, the code four.
    - Steps bar: four labelled segments (5 px bars), pinned to the bottom of the
      cell; done = ink, current = lime with an ink inset outline, upcoming = #d8d9d4.
  - Foot: "Back to top" and "Skip to work" (outlined pills, 42 px) and the demo
    note (13 px muted): "The laptop screen is a demo recreated from the project's
    source. Names, IDs and messages on it are sample data." At ≤ 1240 px wide or
    ≤ 700 px tall it is "Demo screen · sample data", beside the buttons.
- **Panel**: height min(84svh, 800px), radius 36, mist, three dashed rings
  (46%, 72%, 98% of its width) centred at 52% height. The WebGL layer is
  clipped to this rounded rectangle once the jump has landed (the scene reads
  the radius from the CSS).
- **When there isn't room** the detail card goes first (the laptop shows the same
  thing happening): at ≤ 540 px tall; at ≤ 700 px tall and ≤ 1240 px wide; at
  ≤ 740 px tall and ≤ 1100 px wide.

## Scroll structure

The section is a sticky stage over invisible scroll segments (`data-segment`):

| Segment | Height (desktop / phone) | What happens |
| --- | --- | --- |
| hold | 70vh | Thock has landed; he turns to the visitor and waves; the camera starts to push in |
| design · frontend · backend · delivery | 130vh / 115vh each | the chapter's four steps, at 0, 24, 48 and 72% of the segment |
| tail | 110vh | the last chapter holds a moment, then the section scrolls away |

The whole walkthrough is about seven screens of scrolling on a desktop and six and a
half on a phone. That is long: don't add to it, and keep "Skip to work" in sight in
every chapter.

Tabs and the landing's centre card scroll to a chapter's segment (with the
keyboard, ←/→, Home and End move between the tabs); section links that would
cross the whole story land at once instead of fast-forwarding it (`scrollToId`
in `src/timeline.ts`).

## Thock at the laptop

See [06-motion.md](06-motion.md#thock-at-the-laptop). In short: he stands on the
desk to the right of the laptop, turned three-quarters to the visitor, watching
the screen; he hops and reaches toward the screen at each step and turns to wave
at the start and at the end of each chapter. Tap or click him and he turns to
you, cheers and hops.

## Layout: stacked (phones and tablets held upright)

`(max-width: 1100px) and (orientation: portrait)`, the same condition as
`STACKED_QUERY` in `src/timeline.ts`.

- One column that exactly fills the screen (padding 10 px, gap 10 px): the panel
  on top takes all the height the copy leaves (at least 170 px, at most 128vw),
  radius 26; the copy below has a fixed height, so the panel never changes size. What a very
  tall screen leaves over is shared above and below.
- The section title is out of sight (still there for screen readers); the intro shows
  the same words, at min(25px, 6.3vw) on phones, so that they stay on one line down to 320 px.
- Tabs: four equal columns, 36 px, 13.5 px, short labels. Chapter title 25 px,
  summary 15 px, steps clamp(10.5px, 3.15vw, 12px). No detail card. 8 px between title and
  summary, 14 px from the summary to the steps bar. A step's name is always one line: on narrow
  phones "On the device" used to wrap and push the bar up in that chapter.
- Foot: one row, "↑ Top" · "Demo screen · sample data" · "Skip ↓" (38 px).
- **Close-up**: as the chapters start, the camera turns to nearly face the
  display (yaw 6°) and frames the lid edge to edge (93% of the panel's width).
  Thock steps round the laptop's corner and stands in front of its right half,
  smaller, below the display, so he never covers the screen or leaves the panel.
- Short phones (≤ 600 px tall, an iPhone SE with its bars showing): the chapter
  heading goes too; the selected tab already names the chapter.
- Upright tablets (761–1100 px wide): the same stack with larger type (title 32,
  summary 17, tabs 42 px) and the detail card back.

## Layout: phones on their side (≤ 520 px tall, landscape)

Two columns (0.82fr / 1.18fr), the panel as tall as the screen, everything a size
down (summary 14 px, tabs 32 px), no section title or detail card. At ≤ 360 px
tall the chapter heading and the demo note go too.

## Without WebGL / reduced motion

- No WebGL: the panel shows `/posters/work.webp` (laptop + Thock) with the live
  HTML screen pinned onto the poster's screen (corners from
  `src/generated/poster-work-quad.json`).
- Reduced motion: no jump; the landing and the workspace cross-fade, Thock
  doesn't hop or wave, the camera doesn't drift.
