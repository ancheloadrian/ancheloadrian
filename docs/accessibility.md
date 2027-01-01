# Accessibility

Target: WCAG 2.2 AA. Design-side numbers (contrast table, focus style, targets)
are in `design/specs/08-accessibility.md`.

## What's in place

- **Structure**: one `h1` (the headline; the case study title when one is open),
  headings that go down one level at a time, everything in `main` except the footer,
  sections with `aria-labelledby`, and a "Skip to selected work" link first in the page,
  which shows when it has the focus.
- **Keyboard**: every control is a `<button>` or `<a>`; visible focus ring
  everywhere (`:focus-visible`, 3 px ink); tabs are a `tablist` with `aria-selected`
  and `tabpanel`s, and ←/→, Home and End move between them.
- **Case studies** are `role="dialog"` + `aria-modal`: focus moves in, the page
  behind is `inert` and doesn't scroll, Escape closes, and focus and scroll position
  return to the link that opened it.
- **The 3D layer** is `aria-hidden` and lets every tap through. Nothing is only in 3D:
  the chapter copy describes each step, and the demo note explains the screen. Thock
  cheering when tapped is a flourish; nothing depends on it. The page he falls to after five hits has an
  ordinary link as well, right after the headline, which shows when the Tab key reaches it.
- **The keyboard page** is the whole CV as text, with a game on top that nobody has to play: the row of keys at the
  top opens every section. Details in `design/specs/08-accessibility.md`.
- **Pictures** have a description in `content.ts` (`preview.alt`); a diagram's says
  what connects to what.
- **Names** come from the visible words, with extra words for screen readers after them
  (`.sr-only`), so someone using voice control can say what they see. Use `aria-label`
  only where there are no words (the arrows, play and pause) or where it contains them.
- **Fan cards** read "Design, From a wireframe to one clear action. Play this chapter";
  the hidden cards leave the tab order.
- **The demo film** has a pause button, no sound and a description (`video.film.alt`). Its
  playhead is a slider that works with the arrow keys and says the time and the title.
- **The pictures to compare** are one image with one description that covers both, and a slider
  that works with the arrow keys and says how much of each shows.
- **Links that share their words** ("Read the case study") end with the project's name for screen
  readers.
- **Reduced motion**: CSS transitions and animations off, smooth scroll off;
  the 3D cross-fades instead of jumping and has no idle animation. Five hits change the page without a fall, and the
  sections of the keyboard page open without the break.
- **No WebGL**: poster stills and the pinned HTML screen; on the keyboard page a menu of the seven sections.
- **Copy buttons** announce their result.

## Checklist for changes

- New control: native element, visible focus, a name (see Names), at least 44 px tall to a
  finger (add it to the `pointer: coarse` list in `globals.css` if it looks smaller), hover
  styles in `@media (hover: hover)`.
- New colour pair: check contrast (≥ 4.5:1 text, ≥ 3:1 large text and UI parts).
- New motion: respect `prefers-reduced-motion` (CSS media query; `reduced` in the stage).
- New 3D content: say it in text somewhere too.
- Test with the keyboard and at 200% zoom.
- Run axe or Lighthouse on the built site: 1.2.0 has no violations on the landing, in the
  walkthrough, in About and in a case study, on phone and desktop sizes; 1.4.0 has none on the keyboard page either
  (title, playing, controls, all seven sections, and without WebGL). Axe can't judge text that lies over the 3D:
  those ratios were measured from the picture.

## Known gaps

- The landing composition scales with the viewport rather than reflowing; at
  very large zoom on desktop it letterboxes rather than wrapping. Text stays
  readable because it scales up with `--W`.
