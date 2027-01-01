# 09 · The keyboard page (`/keyboard`)

Frames: [Thock falls](../frames/desktop-17-thock-falls.png) ([phone](../frames/phone-17-thock-falls.png)) ·
[he lands](../frames/desktop-18-keyboard-lands.png) · [title](../frames/desktop-19-keyboard-title.png)
([phone](../frames/phone-19-keyboard-title.png)) · [playing](../frames/desktop-20-keyboard-play.png)
([phone](../frames/phone-20-keyboard-play.png)) · [a slam](../frames/desktop-21-keyboard-slam.png) ·
the sections, 22 to 28 · [all seven open](../frames/desktop-29-keyboard-finish.png) ·
[night](../frames/desktop-30-keyboard-night.png)
Code: `src/app/keyboard/`, `src/keyboard/` (how it is put together: [docs/keyboard.md](../../docs/keyboard.md))

## Idea

Adrian's CV as a small platform game. The screen is a desk with one giant keyboard on it, seen from an
isometric angle, and Thock, as big as a fingertip, walks across its keys. Seven keys are coloured and
each has a part of the CV under it. Stand on one, jump, slam, and the keycap breaks: he drops in, and
that part opens as a page in the key's colour.

It is the world Thock comes from: the Esc position is a bare red switch, because he is wearing the
keycap. It was designed first as a portfolio of its own and came into this site in 1.4.0, so it keeps
its own look on purpose (a white keyboard on a blueprint) instead of taking on the main page's paper,
ink and lime. What the two pages share is Thock.

There is one way in that nobody is told about: **hit Thock five times** on the main page and he falls
down here.

## Look

- **Colour** (`design/tokens.json` → `color.keyboard`): a blueprint-blue desk mat, warm white keycaps, grey
  ones for Tab, Shift and the like. **Colour on the board always means a section**; the interface is dark
  glass over the mat, a section is drafting paper. The one action (Start playing, Slam) is Thock's red,
  `signal`. Lime belongs to the main page; the K key's yellow-green is its own colour.
- **Type**: M PLUS Rounded 1c 700 to 900 for keycaps, titles and buttons, IBM Plex Sans for reading. Both are
  loaded on this page only.
- **Shapes**: anything to press looks like a keycap, with a darker lower edge (an inset shadow of 3 to 9 px)
  that gets thinner while it is held down.
- **Drawing**: the mat carries the keyboard's real dimensions, like a technical drawing (1u = 19.05 mm,
  15u = 285.75 mm), and a title block with the name and the role. A section's page has the same 32 px grid.

| Key | Section | Colour | |
| --- | --- | --- | --- |
| A | About | #ff7ab8 | the summary, a plate of facts, three things the work centres on |
| E | Experience | #ffb62e | the years as bars, then the three roles on a line |
| P | Projects | #4d9dff | three cards, in the CV's words, with their keywords |
| S | Skills | #3ddc97 | every keyword as a keycap; H, V and B on it say which projects name it |
| H | Education history | #a488ff | the degree as a certificate, and the years again |
| R | Resume | #2ccfd6 | the CV as it is printed, the PDF, and the same as text to copy |
| K | Contact | #c3e03a | email, phone, LinkedIn, place |

Ink on any of the seven is about 6:1 or better.

## The way down

| When | What happens |
| --- | --- |
| Hits 1 and 2 | he cheers and hops, as he always did. The first one also fetches the next page quietly |
| Hit 3 | he rocks on his feet, 0.24 rad away from the finger |
| Hit 4 | he rocks further, 0.44 rad, arms going round |
| Hit 5 | 0.66 s of losing his balance over the edge of one boot, then he goes over and falls, turning at 6.5 rad/s, out of the bottom of the screen |
| Then | a curtain in the mat's blue, with the same grid, comes up in 0.42 s, as if the page followed him down. The address changes behind it |
| On the keyboard | he comes in at the top as large as he left (a quarter of the screen), and falls **away** from the visitor for 1.25 s, getting smaller, onto the space bar, while the camera goes after him |
| He lands | as hard as a slam does: a ring of light, dust, stars, a *thock*. He lies flat for 0.6 s, waves, and the camera draws back to the title shot (1.5 s), where the words appear |

The hits count anywhere on the page, for as long as the visit lasts, and add up. Beside the laptop he goes
over to the free side, because the laptop's display lies over the 3D and would cut him; in the middle
of his jump he has nothing to balance on and falls at once. A hit never takes a click away from a link
or a card that lies under him.

"Back up to the site", top left, returns to the exact spot the visitor fell from, with Thock on his feet
again. So does the browser's Back.

## The title card

The board runs from corner to corner, so the name, the role and the pitch take the empty top left
(84 px down, at most 440 px wide) and a card with the controls takes the bottom right (410 px wide, 20 px
radius): the four controls, **Start playing** in red, and "Skip the game and read the CV" as a quiet link,
which opens About. Until the 3D is there the button says "Setting up the keyboard".

## Playing

| | With a keyboard | With fingers |
| --- | --- | --- |
| Walk | W A S D or the arrow keys | a pad of 132 px, bottom left, which moves under the thumb wherever it comes down on the left; within 24° of a row or a column it snaps to it |
| Jump | Space | **Jump**, 88 px, bottom right |
| Slam | Shift in the air | **Slam**, 72 px: on a coloured key it does the hop as well |
| Out of a section | Esc | Close |

- He stops at the edge of a key and windmills for 0.38 s; only then does he step off. A jump still counts
  0.1 s after the edge, and one pressed 0.13 s too early is kept. If he falls between the keys he is back on
  the last one in a moment: nothing is ever lost.
- **The line at the bottom** teaches one thing at a time (walk, jump, slam), says "Nice." and goes for good
  when all three have been done. It also speaks up the first time something goes wrong.
- **The label** hangs over a coloured key he is near (3.1 units), with its name; on the key itself it says how
  to break it. It stays whole on a narrow screen while its pointer stays on the key.
- **Slam** on a phone has a white ring while he is in the air, and a second one that runs outward when a slam
  would open something.
- **The row of keys at the top** opens any section directly: Thock appears over that key and does the slam
  himself. A dot marks the ones that have been opened, and a counter says how many of the seven.
- **The light** on the desk follows the clock in Colombo: day, a warm hour at sunrise and sunset, and a night in
  which the keys glow and Thock carries a small lamp. Slamming Fn, where real keyboards keep their light
  switch, steps through Colombo, day and night.

### A slam on a coloured key

| Time | |
| --- | --- |
| 0 | everything stops for 0.09 s; the cap cracks from the point he hit, the section's colour runs out over the board |
| 0.1 s | it shatters into real pieces that bounce and slide; the room goes dark (45%), the open switch glows |
| 0.36 s | the camera dives after him (0.85 s), tilting toward straight down |
| 0.64 s | the page opens as a circle out of the key, in its colour (0.58 s), and clears to paper |

Out again: the page closes to the middle of the screen (0.48 s), he shoots up out of the hole, and the cap
puts itself back together (0.46 s). On any other key the cap bottoms out, the board ripples, nothing breaks.

When the seventh section closes, the seven keys light up one after the other with confetti, he cheers, and
a small card says that this was the whole CV, with the PDF and the contact details.

## A section

A sheet over the board: a bar in the section's colour (its key, its name, the seven tabs, the way back) and
one column of at most 1000 px on paper. At the head stands a picture of Thock on that key. **Then he
follows the reader**: scroll on, and he hops out of the picture and waits at the part being read (on a role
of the timeline, on a project's card, on the bar that explains a skill, on the line at the foot). He only
stands on ledges the layout keeps clear for him, never over a word, and sits still while there is reading to
do. At the foot, Back and On lead to the next section in the order A, E, P, S, H, R, K.

## Sizes

| Condition | What changes |
| --- | --- |
| a finger (`data-touch`) | pad, Jump and Slam; the keys at the top 40 px, the tools 44; no live blur behind the glass |
| ≤ 700 px wide, over 520 tall | two rows at the top, the keys across the second; the title card is a sheet along the bottom with the board above it; a section's tabs get a row of their own |
| tablets held upright | the same sheet, 540 px wide, in the middle |
| ≤ 520 px tall (a phone on its side) | one slim row; the name top left, the two buttons bottom right; smaller controls in the corners, the line at the bottom between them |
| ≤ 700 px wide | the sections in one column; the picture floats right and the words run round it |
| ≤ 350 px wide | the counter goes (the dots count already), the controls shrink |

The camera shows 11.4 units of the board from top to bottom on a wide screen, up to 16 on a tall phone and as
few as 7.5 on a short one, so Thock stays readable. The page never scrolls, bounces or zooms; only a
section's sheet scrolls. Everything keeps clear of a notch and the home bar.

## Without the show

- **Reduced motion**: the fifth hit simply changes the page. No fall, no shaking, no freeze, no circle; the
  sections open at once and Thock stays in his pictures.
- **No WebGL**: on the main page his still rocks and falls in front of the cards. Here the card becomes a menu
  of the seven sections and says why.
- **Nobody has to play**, and nobody has to know about the five hits: the row of keys opens everything, every
  section has an address (`/keyboard#projects`), and a link for the Tab key leads here from the landing.

## Don't

- Don't bring the main page's lime, tagline or cards here, or this page's colours there.
- Don't colour a key that opens nothing.
- Don't write on the main page that Thock can be hit. He is there to be found.
- Don't let him stand on a word.
