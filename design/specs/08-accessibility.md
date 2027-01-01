# 08 · Accessibility (design side)

Implementation notes and the test checklist are in `docs/accessibility.md`.

## Contrast (WCAG 2.2 AA)

| Pair | Ratio | OK for |
| --- | --- | --- |
| ink on paper | 15.0 | all text |
| muted #6b6b66 on paper | 5.0 | all text |
| muted on #efefeb (detail card) | 4.6 | all text |
| muted on mist | 4.2 | large text only (don't use for small text on mist) |
| muted on pill | 4.5 | borderline; keep labels on pills ink |
| ink on lime | 14.1 | all text |
| ink on mist | 12.6 | all text |
| #4b4b46 on mist (card labels) | 6.9 | all text |
| #45453f on mist / on paper (card details, role points) | 7.6 / 9.1 | all text |
| #55554f on mist (captions, diagram notes) | 5.9 | all text |
| ink on lime `mark` (About highlights) | 14.1 | all text |
| #cfcfc8 on ink / on #3b3b38 (diagram core) | 10.2 / 7.2 | all text |
| paper on graphite | 14.1 | all text |
| #b9b9b2 on graphite (footer note) | 7.6 | all text |
| #d7dce4 / #8b95a8 on #0b0e14 (code) | 14.0 / 6.4 | all text |
| paper on #3b3b38 (the film's titles track) | 10.6 | all text |
| lime on ink (the "Generated", "After" and "Finished" tags, the card's arrow) | 14.1 | all text |
| ink on lime (the logo's badge, the handle between two pictures) | 14.1 | all text |

On the keyboard page:

| Pair | Ratio | OK for |
| --- | --- | --- |
| its ink #131d38 on drafting paper / on a white keycap | 15.4 / 14.9 | all text |
| soft ink #52607f on drafting paper | 5.8 | all text |
| its ink on the seven section colours | 6.0 (purple, blue) to 11.1 (yellow-green) | all text |
| its ink on red (Start playing, Slam) | 5.0 | all text |
| white on the desk mat | 9.1 | all text |
| white on the dark glass, with white keys behind it / on the counter in it | 5.8 / 5.1 at the least | all text |

Lime on paper is 1.1:1, so lime never carries meaning alone: the selected tab
and the current step also change shape or outline, and lime fills always sit
under ink text.

## Focus, keyboard, targets

- Every interactive element shows a 3 px ink focus ring with a 3 px offset.
- Order follows the page: skip link → nav → landing (with the link to the keyboard page) → tabs → chapter copy →
  jump buttons → work → visuals → about → contact → footer → section bar (only when it shows).
- The skip link appears when it gets the focus.
- Everything between the skip link and the footer is in `main`; headings go down one level at
  a time (small labels like "The decision" are not headings).
- A control is called what it says: names come from the visible words, with extra words
  for screen readers added after them ("Skip" … "to work"), never instead of them, so
  voice control works.
- The film's playhead is a slider: ←/→ move it a quarter of a second, Home and End go to
  the ends, and it reads out the time and the title on screen.
- So is the handle between two pictures: ←/→ move it 5%, and it reads out how much of each one
  shows ("70 percent before, 30 percent after"). One description covers both pictures.
- The fan cards and arrows are real buttons; tabs use `role="tab"` and
  `aria-selected`, and ←/→, Home and End move between them.
- The case study is a `role="dialog"` with `aria-modal`: focus moves into it, the
  page behind is `inert`, Escape closes it and focus returns to the link that
  opened it.
- Targets: at least 44 px tall to a finger, whatever they look like (see
  [05-components](05-components.md#buttons)); footer links 45 px.

## Motion and 3D

- The WebGL layer is decorative (`aria-hidden`); everything it shows is also said
  in text (chapter copy, demo note, alt-free posters).
- Thock's reaction to a tap is a flourish, not a control: nothing depends on it. The page he falls to has a
  link of its own for the Tab key, and an address.
- Reduced motion: no jump, cross-fade instead; no idle animation, no arrivals.
- Without WebGL: poster stills in the same places, same layout.
- The demo film starts by itself but has a pause button right under it, no sound and no
  flashing; with reduced motion it waits to be played. Its description says what happens
  in it (`video.film.alt`).

## The keyboard page

- **The game is optional.** The row of keys at the top is a `nav` of real buttons ("A, About") that opens every
  section; "Skip the game and read the CV" is on the first card. The sections are ordinary text.
- The board is one tab stop with a description. W A S D, the arrows, Space and Shift steer Thock only during the
  game. On the title card and in a section they do what they always do, and a button or link that has the focus
  keeps Space and Enter even during the game.
- A section is a `role="dialog"` with `aria-modal`; the board behind it is `inert`, Escape or Back closes it, and
  the focus returns to the board.
- White focus rings on the board, ink ones on paper. Sound is on at first, as in any game, but nothing is heard
  before the first click; the button for it is top right, M does the same during the game, and the choice is
  remembered.
- Thock beside the text is decoration (`aria-hidden`), and so are the touch controls: a screen reader gets the
  row of keys instead.

## Copy

- One `h1` per page state (the landing headline; the case study title when open).
- Pictures carry their own description (`preview.alt`): a diagram's says what
  connects to what, because its boxes are hidden from screen readers.
- The demo note sits under every chapter so the recreated screens are never
  mistaken for live data.
