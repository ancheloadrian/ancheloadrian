# 05 · Components

Code: `src/app/globals.css` (class names below), `src/ui/shared.tsx` (icons, `CvButton`, `CopyButton`, `FitBox`)

The system is small on purpose: paper, ink, mist and graphite surfaces, one
lime accent, one typeface in a few weights, round pills everywhere. Colours are
tokens (`design/tokens.json`); in CSS use `var(--paper)` etc., in Tailwind
classes `bg-paper`, `text-ink`, `text-muted`, `border-ink`.

## Type

| Role | Size | Weight / tracking | Where |
| --- | --- | --- | --- |
| Headline | 0.148W (0.2W phone) | 800, −0.056em, line-height 1 | landing |
| Display titles (`.display`) | clamp(56px, 11vw, 190px) for `.big`; 28–56 px in the walkthrough | 800, −0.052em, line-height 0.88, uppercase | section titles |
| Large text (`.statement` in Visuals) | clamp(22px, 2.3vw, 36px) | 600, −0.03em, line-height 1.24; in About one phrase per paragraph in a lime `mark` | About, Visuals |
| Body | 16–18 px | 400–500, line-height 1.5–1.55 | everywhere |
| Labels | 13–15 px | 600–700 | meta, steps, chips, buttons |
| Code | 13–15 px JetBrains Mono | 400–500 | code detail, part dimensions |

## Buttons

| Class | Look | Use |
| --- | --- | --- |
| `.btn` | 46 px pill, 1.5 px ink outline, 15 px / 700; hover: ink fill, paper text | secondary actions (Open profile, Copy) |
| `.btn.primary` | lime fill; hover: ink fill, lime text | the one main action in a block (Download CV, Read the case study) |
| `.btn.solid` | ink fill, paper text; hover: paper fill, ink text | the main action on a lime card (Send an email) |
| `.jump-btn` | 42 px outline pill, 14.5 px / 700, icon 15 px; hover lime | Back to top / Skip to work |
| `.fan-arrow` | circle max(46px, 0.0517W), ink outline; hover lime | the fan of cards, prev/next |
| `.cut-play` | 44 px disc, paper with an ink icon; hover lime | play and pause the film on the editing desk |
| `.talk` | rotated ink pill, paper text; hover lime with ink text | Say hello (to `#contact`) |
| `.nav-cv` | text + arrow, underline on hover | nav Download CV |

Every button and link has a visible focus ring: `outline: 3px solid ink,
offset 3px, radius 6px` (`:focus-visible`; lime on the graphite editing desk).

**Touch**: a control may look 36 to 40 px tall, but with a finger (`pointer: coarse`) it
reaches 44: nav pills, tabs, jump buttons, contact buttons and the logo carry an
invisible `::after` that sticks out 4 px above and below (10 on the logo). Leave at
least 8 px of gap around them.

**Hover** styles always sit in `@media (hover: hover)`, so a tap on a phone never
leaves a button stuck in its hover colour. **Press**: every control shrinks to
96% while it is held down (0.15 s).

## Pills, tabs, chips

- **Nav pills**: 38 px (36 on phones), radius 8, `pill` fill, 15 px / 500; hover lime.
- **Section bar** (`.section-bar`): the same links on an ink pill, current = lime
  (see [04-sections](04-sections.md#section-bar)).
- **Tabs** (`role="tab"`): 40 px (36 on phones), radius 8, `pill` fill, 15 px / 600;
  `aria-selected="true"` → lime; hover #dcdcd7 (lime stays lime); ←/→, Home and
  End move between them.
- **Chips**: 13 px / 600, radius 99, #ebebe7, 5 × 11 px padding; lists of
  keywords only, not interactive.
- **Logo**: "adrian" 800, tracking −0.065em, plus a 9 px "dev" badge, a lime pill with ink
  text. One badge for the landing, the case studies and the footer (until 1.3.0 it was ink
  everywhere but the footer, which looked like a mistake).

## Cards and surfaces

| Class | Look | Use |
| --- | --- | --- |
| `.panel` | mist, radius 36 (26 phone), dashed rings | the walkthrough's 3D panel |
| `.detail` | #efefeb, radius 18, 16 × 18 padding; `.code` variant #0b0e14 with #d7dce4 text | chapter detail |
| `.frame` | a `figure`: mist, radius 30 (22 phone); inner radius 14 with a soft drop shadow (diagrams: 18, flat); 13 px caption #55554f under it | work rows, case studies |
| `.flow` | diagram: mist boxes, one ink core, 2 px wires, one lime box at most | inside a `.frame` (see [04-sections](04-sections.md#diagrams)) |
| `.fact` | mist, radius 26, padding 22 × 24 | About: education, location |
| `.cbox` | mist (or lime), radius 24, padding 20, min height 150 | contact cards |
| `.fan-card` | 0.229W × 0.34W, radius 0.026W; lime / graphite / mist; `.fan-go` is the arrow disc on the centre one | the fan of cards |
| `.cut` | graphite, radius 14, soft drop shadow: film, bar, ruler, two tracks, playhead | the editing desk in Visuals (see [04-sections](04-sections.md#the-editing-desk)) |
| `.compare` | two pictures cut at a paper line with a 44 px lime handle; ink tags in the top corners | Images and 3D in Visuals (see [04-sections](04-sections.md#two-pictures-to-compare)) |
| `.case`, `.case-in` | full-screen paper overlay; its content, which is also a page of its own | case studies |

## Icons

Inline SVGs in `src/ui/shared.tsx` (arrows: up, down, side, up-right; play, pause),
16 px, `currentColor`, `aria-hidden`. No icon fonts, no emoji.

## Skip link

`.skip`: "Skip to selected work", the first stop of the Tab key. Clipped out of sight
until it has the focus, then a lime pill in the top left corner.

## Steps bar

Four equal columns, 6 px gap; each a 5 px rounded bar over a 13 px / 600 label.
Upcoming #d8d9d4 / muted label; done ink / ink label; current lime with a 1.5 px
inset ink outline.

## Space

Sections, titles and rows use three tokens and nothing else: `--space-section`,
`--space-title`, `--space-row` (see [04-sections](04-sections.md#the-rhythm)). A new section is a
`.band` with a `BandHead`; it needs no padding of its own. Paragraphs, list items and captions
never end on a single word (`text-wrap: pretty`).

## Adding a component

Use the tokens, a pill or a rounded card from this page, Host Grotesk at one of
the sizes above, and lime only if it is the active or primary thing, or the one
thing to notice. Hover styles go in `@media (hover: hover)`. Then add it
here (class, look, use) and add a frame state if it appears in a new place.
