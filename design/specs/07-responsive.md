# 07 · Responsive

Four layouts, chosen by shape as much as by width:

| Layout | When | Landing | Walkthrough |
| --- | --- | --- | --- |
| **Wide** | anything not below | the desktop composition, scaled by `--W` | two columns: copy left, panel right |
| **Tablet, upright** | 761–1100 px wide, portrait | the desktop composition; the section ends where it ends | stacked, larger type, with the detail card |
| **Phone, upright** | ≤ 760 px wide, portrait | re-composed on `--W = 100vw`, 1.86W tall | stacked; close-up of the display |
| **Phone on its side** | ≤ 520 px tall, landscape | the desktop composition, smaller nav pills | two columns, everything a size down |

## Breakpoints

| Condition | What changes |
| --- | --- |
| any | The landing composition scales with `--W = min(100vw, 129svh, 1720px)`, so it always fits the first screen and never reflows. The walkthrough's copy scales with the screen's height too (see [02-walkthrough](02-walkthrough.md)). |
| any | The space between sections, titles and rows scales with the width, between a phone's and a wide screen's (see [04-sections](04-sections.md#the-rhythm)). |
| ≤ 1240 px wide | Walkthrough: tabs in four equal columns, short labels and intro, short demo note. About: two text columns, the cards and the skills under them. Contact cards 2 × 2. The footer's note on its own line. |
| ≤ 1100 px wide **and portrait** (`layout.stackedBreakpoint`) | Walkthrough stacks; the scene frames a close-up; chapter segments 115vh. |
| ≤ 900 px wide | Work rows and the film's row stack (frame first); About's text in one column; skills 2 columns; experience rows stack. |
| ≤ 760 px wide | Images and 3D stack. |
| ≤ 760 px wide **and portrait** (`layout.compactBreakpoint`) | Landing re-composed (see [01-landing](01-landing.md)). |
| ≤ 560 px wide | Skills, About's cards and contact cards one column; frame radius 22; the section bar spans the screen; the film's shots track 46 px tall; the pictures to compare 4:3 (16:10 above). |
| ≤ 350 px wide | The film's "Drag the playhead" hint goes. |
| a finger (`pointer: coarse`) | Small controls reach 44 px (see [05-components](05-components.md#buttons)). |
| ≤ 520 px tall, landscape | The landing's cards show their names only, and the arrows stand further out. |
| short screens | Detail card hidden at ≤ 540 px tall, at ≤ 700 px tall if ≤ 1240 px wide, at ≤ 740 px tall if ≤ 1100 px wide. |
| the frame ≤ 460 px wide (container) | Diagrams switch to their narrow form. |

## Viewport units

- Layout uses **`svh`**, the smallest viewport, so nothing sits under a phone's
  browser bars and nothing moves when they slide away.
- The WebGL canvas uses **`lvh`**, the largest, so it always covers the screen and
  never resizes while scrolling.
- No `dvh`: it changes during the first scroll on every phone and makes the
  layout jump.

## Sizes to check

Frames are captured at 1440 × 900, 1366 × 657, 768 × 1024, 390 × 664, 375 × 553 and
844 × 390. Also check 1512 × 755 (a 14-inch MacBook with the browser's bars showing, which is what
Adrian looks at), 1920 × 1080, 1280 × 593, 1180 × 820 and 1024 × 768 (tablets on their side, where
"desktop" layouts are at their tightest), 360 × 640, 320 × 568 and 430 × 932. A phone's real viewport is much shorter than its screen: an iPhone 14
is 390 × 664 in Safari with the bars showing, not 390 × 844.

## Rules

- Nothing scrolls sideways at any size (`document.documentElement.scrollWidth`
  equals the viewport width), and no row of controls hides part of itself.
- The walkthrough's copy, tabs and buttons fit on the screen in every chapter.
- On phones, nothing the visitor must read sits under Thock or the laptop, and
  he never leaves the panel.
- Touch: no hover-only information, no hover styles left on after a tap; controls look
  at least 36 px tall and can be hit over at least 44.
- What peeks in from the side must still be readable: on phones the fan's side cards
  show their names on the half that is on the screen.
- The keyboard page has sizes of its own (see [09-keyboard](09-keyboard.md#sizes)). It was checked at all the
  sizes above and at 667 × 375, 568 × 320, 700 × 900 and 932 × 430: nothing overlaps, leaves the screen or is cut.
- The stacked condition is written in two places, `STACKED_QUERY` in
  `src/timeline.ts` and the media queries in `globals.css`. Change both, and the
  token, together.
