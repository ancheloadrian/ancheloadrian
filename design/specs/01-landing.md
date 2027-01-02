# 01 · Landing

Frames: [desktop](../frames/desktop-01-landing.png) · [phone](../frames/phone-01-landing.png) ·
[no WebGL](../frames/desktop-nowebgl-01-landing.png)
Code: `src/ui/hero.tsx`, `src/app/globals.css` (landing block), `src/scene/stage.ts` (Thock's landing pose)

## Idea

A toy-brand poster, composed like the lomo reference (a 3D-character learning
site): a giant two-line headline, **MEET / ADRIAN!**, with Thock standing on
the second line like a platformer character on a ledge. Everything else (nav,
tagline, the black "Say hello" blob, two floating props, dashed rings, the fan
of cards) is arranged around that one image.

**Thock introduces Adrian; he isn't Adrian.** Until 1.5.0 the headline said "HI, I'M / ADRIAN!", and with
him standing on it, waving, it was Thock who seemed to say so. Whatever stands beside him speaks *about*
Adrian: no "I", "my" or "let's" (`docs/content.md`).

The props say what Adrian does before a word is read: a **cursor** (software, his main work) and a
**clapperboard** (video, which comes second). A prop that needs explaining doesn't belong here: until
1.2.0 the second one was a ball bearing, a nod to the walkthrough's project, and it
read as a ring with no purpose.

## The unit: `--W`

The landing screen is one composition scaled by a single length so it always
fits the first screen:

```css
--W: min(100vw, 129svh, 1720px);   /* design/tokens.json → layout.compositionWidth */
```

Every position and size below is a multiple of `W` (desktop). The composition
is centred (`margin: 0 auto`), so on very wide or short screens it letterboxes
on paper. At 1440 × 900, W ≈ 1161 px. The section is `min(100svh, W)` tall: on a
tablet held upright it ends where the composition ends instead of leaving a
blank band. Heights use `svh` (never `dvh`), so nothing moves when a phone's
browser bars slide away.

## Elements (desktop, tablets, and phones on their side)

| Element | Position (left, top) | Size | Notes |
| --- | --- | --- | --- |
| Nav | centred, top max(18px, 0.022W) | width max(0.934W, min(100vw − 36px, 760px)) | logo · pills (centred) · Download CV |
| Logo | – | clamp(24px, 0.026W, 38px), 800, tracking −0.065em | "adrian" + a 9 px "dev" badge (lime pill, ink text, the same everywhere the logo is) |
| Nav pills | centred | 38 px tall, 15 px / 500 | Process, Work, About, Experience, Contact; hover lime |
| Download CV | right | 44 px tall, 15 px / 600 | link to `/cv.pdf`, saved as `Adrian-Anchelo-CV.pdf` |
| Tagline | 0.0355W, 0.158W | 0.0306W, 700, line-height 1.12, tracking −0.035em | two lines that break where a reader pauses: "Senior software engineer / building business apps". On the same left edge as the logo and the H, a line's height above "HI" |
| Headline line 1 "MEET" | 0.03W, 0.2378W | 0.148W, 800, tracking −0.056em, line-height 1 | 0.34W wide, which leaves 0.015W to Thock's mitt; a longer word would run into him |
| Headline line 2 "ADRIAN!" | 0.3W, 0.3548W | same | cap line at 0.3762W from the top of the composition |
| **Thock slot** | centre x 0.4845W; soles at 0.3762W | 0.168W tall × 0.1978W wide | his box: soles to helmet top, mitt to mitt (aspect 1.1774); hit him and he reacts, hit him five times and he falls (see below) |
| "Say hello" blob | 0.6W, 0.226W (clear of his waving mitt) | 0.142W × 0.09W (at least 112 × 44 px), rotated −6° | ink pill, paper text 700; hover lime. Keep the words to about 58 px at 15 px type: "Get in touch" touches the edge at 112 px |
| Clapperboard (prop) | centre 0.836W, 0.172W | slot 0.112W; with its stick up it fills about 90% of the height | slot `float-a`, 3D |
| Lime cursor (prop) | centre 0.14W, 0.5W | slot 0.096W; the cursor fills about 80% of it | slot `float-b`, 3D |
| Dashed rings | centre 0.5W, 0.43W | Ø 0.74W, 0.98W, 1.3W | 1 px dashed `line` |
| Chapter fan | anchor 0.506W, 0.5576W | cards 0.229W × 0.34W, radius 0.026W | see below |
| Fan arrows | 0.1196W / 0.8752W, ~0.72W | max(46px, 0.0517W) | ink outline circles, hover lime |

### Thock on the headline

- His soles sit exactly on the **cap line** of "ADRIAN!" (the top of the capitals),
  over the **D and R** (flat tops) on desktop.
- Nothing hangs over his head: until 1.3.0 the tagline did, in three lines set so tight that they
  touched, and it read as a mistake. If the tagline or
  headline moves, recompute the slot so he still stands on the letters (measure
  the cap line in the browser: line box top + half-leading + font ascent − cap
  height; for Host Grotesk 800 at line-height 1 that is 0.141em below the line
  box top).
- He is turned a little (yaw −0.2 rad) and leans in a touch (pitch 0.08 rad);
  the turn follows the pointer (±0.5 rad), and his pupils look at it.
- He renders in front of everything on the landing screen (the WebGL layer is
  above the page; it ignores the pointer).
- Until his take-off point the WebGL layer scrolls **with** the page, so he never
  slides on the letters (see [06-motion](06-motion.md#the-3d-layer-and-the-scroll)).
- **Hit him** (a click or a tap) and he cheers, the third and fourth time he rocks on his feet, and the
  fifth knocks him off: he tips over the letters, falls in front of everything out of the bottom of the
  screen, and lands on the [keyboard page](09-keyboard.md#the-way-down). Nothing on the page says so.
- For the Tab key there is a link right after the headline, "Read Adrian's CV on Thock's keyboard". It only shows
  while it has the focus, like the skip link, as an ink pill with paper text, top left.

### The fan of cards

Seven cards, **the software first**: the walkthrough's four chapters in their order, then the three
blocks of Visuals (Design, Frontend, Backend, Delivery, Video, Images, 3D). Adrian is a software
engineer before anything else, so the fan opens on Frontend with Design and Backend at its sides, and
the visuals come after Delivery, or the other way round before Design. (Until 1.5.0 Video stood beside
Frontend on the first screen, as if the two weighed the same.)

- The active card sits upright in the centre (lime, title 0.039W / 800, description
  600); its neighbours tilt ±14° and drop 0.045W (left: graphite with paper text,
  right: mist), showing their name rotated along the side. The other two hide behind.
- On its **right shoulder** the centre card carries its 3D object still
  (`/posters/obj-<card>.webp`, 0.12W), breaking the card's outline: a UI card, a cube, a
  picture of two peaks, a frame of film, `</>` brackets, a database, a paper plane. White and
  ink with a lime detail, so they read on the lime card.
- On its **left shoulder**, an ink disc (0.034W, 0.018W in from the corner) with a lime
  arrow pointing down: the card is a way in, not just a label. It nudges 4 px down on
  hover.

The arrows, the side cards and (on touch screens) a **sideways swipe** turn the
fan. Clicking the centre card plays that chapter of the walkthrough; Video, Images and 3D go to
their blocks in Visuals (`#video`, `#images`, `#3d`, see [04-sections](04-sections.md#visuals-visuals)).
The line on a card is balanced (`text-wrap`), so it never leaves one word alone.

## Phone (≤ 760 px, held upright)

`--W` becomes `100vw` and the composition grows to `1.86W` tall. (A phone on its
side keeps the desktop composition, with the nav 8 px from the top and 32 px pills. Its cards
are too small for a description, so they carry the name only, the arrows stand further out, at
0.06W and 0.94W, and the clapperboard moves to 0.85W, clear of "Say hello".)

| Element | Position | Size |
| --- | --- | --- |
| Nav | 16 px top, 5vw sides; the five pills share one row under the logo, no sideways scroll | pills 36 px tall, clamp(12.5px, 3.6vw, 14px) |
| Tagline | 5.8vw, 0.37W, level with the clapperboard | 0.056W, the same two lines |
| Headline | line 1 at 5vw, 0.66W; line 2 **indented** to 16.5vw, 0.84W | 0.2W |
| Thock slot | centre x 0.72W; soles at 0.8682W | 0.32W tall × 0.3768W wide (stands on the A and N) |
| Clapperboard | 0.735W, 0.3W (never above 106 px, so it clears the nav at 320 px) | slot 0.215W |
| Cursor | 0.75W, 1.01W | slot 0.19W |
| Say hello | 0.06W, 1.032W (just clear of the letters: ink on ink merges) | 0.35W × 0.12W, rotated −5°, centred text |
| Fan | anchor 50%, 1.17W | cards 0.44W × 0.62W, ±13°, offset ±0.3W; object 0.22W; arrow disc 0.072W, 0.034W in |
| Side cards' names | 48% in from the card's outer edge | on the inner half, because the outer half is off the screen |
| Arrows | 0.1W / 0.9W at 1.62W | on paper fill (they overlap the cards) |

## Without WebGL

Each 3D slot shows its poster still (`/posters/thock.webp`, `clapper.webp`,
`cursor.webp`), rendered from the same code by `npm run posters`, so the page
looks the same, just still. The stills fade out once the live scene is ready
(`html[data-scene="live"]`). Thock's still takes hits too: it rocks by 4.5 to 12 degrees, and at the
fifth it tips and falls in front of the cards (1 s).

## Don't

- Don't let Thock overlap the tagline or cover letters a visitor needs to read
  ("MEET" must stay whole).
- Don't put words in his mouth: nothing on this screen is in the first person.
- Don't add a second accent colour; lime is the only one.
- Don't make the headline wrap: both lines are `white-space: nowrap` and sized
  by `W`.
