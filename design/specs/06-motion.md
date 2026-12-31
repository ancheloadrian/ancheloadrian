# 06 · Motion

Code: `src/timeline.ts` (scroll → story values), `src/scene/stage.ts` (the 3D, Thock's
placement and jump), `src/scene/thock.ts` (his poses), `src/app/globals.css` (UI transitions)

Everything in the story is **scrubbed by the scroll**: positions and poses are
pure functions of how far the visitor has scrolled, so scrolling back plays it
backwards. Only small flourishes run on the clock (breathing, blinking, waves,
hops), and those stop with reduced motion.

## The 3D layer and the scroll

The WebGL canvas is a little taller than the screen (by `--lead` = 0.16 × the
landing's height) and **scrolls with the page** until Thock's take-off point, then
pins. So while he stands on the headline, he and the floating props are moved by
the browser's own scrolling and can't lag or slide against the letters, even on
a phone that is busy. The script only places things that are already in motion.

## Story values (from `src/timeline.ts`)

| Value | Range | Meaning |
| --- | --- | --- |
| `intro` | 0 → 1 | landing screen scrolled away (scrollY ÷ landing height); smoothed with a 60 ms lag |
| `hold` | 0 → 1 | progress through the hold segment (Thock has landed) |
| `chapter` | 0 → 4 | chapter index + progress within it |
| `screenChapter`, `screenStep` | −1…3, 0…3 | what the laptop screen shows (steps at 0, .24, .48, .72 of a chapter) |

## The jump (landing → laptop)

Fractions of the landing screen scrolled (`intro`), constants in `stage.ts`:

| intro | Thock |
| --- | --- |
| 0 – 0.03 | standing on "ADRIAN!" |
| 0.03 – 0.16 (`P_TO`) | crouches (squash), still riding the letters |
| 0.16 (`TAKEOFF`) | **leaves the letters**; the 3D layer pins at the same moment, so he never rides them off the top |
| 0.16 – 0.72 (`P_LAND`) | arcs across (apex +13% of the screen height, clamped 40 px below the top), stretched with mitts up, a full **cartwheel in the picture plane** (clockwise), then falls with mitts up, looking down, mouth "o" |
| 0.72 – 0.82 (`P_END`) | lands beside the laptop with a squash that springs back |

Meanwhile: the clapperboard and cursor fly off (0 → 0.4), the laptop rises and grows
in (0.28 → 0.96, ease-out-back, or sooner if more of the panel is already on
screen, so the panel is never empty), its lid opens (0.5 → 0.92), and the HTML
screen fades in (0.9 → 1). Once landed, the WebGL layer is clipped to the panel.

## Thock at the laptop

| When | What he does |
| --- | --- |
| Always | stands on the desk right of the laptop, turned three-quarters to the visitor (yaw −38°), drifts ±0.04 rad, breathes, blinks; his pupils follow the screen's point of interest |
| `hold` 0 – 0.25 – 0.55 – 0.85 | turns to the visitor and **waves** (once per greeting) |
| Each new step | **hops** (crouch, 0.07 up, land with a kick) and **reaches** his near mitt toward the screen for 1.6 s |
| End of each chapter (0.80 – 0.95 of it) | turns to the visitor and waves |
| Camera pushes in (`hold` 0.25 → 0.95) | steps closer (spot 1.5 → 1.3, scale 2.05 → 1.85); if there's no room beside the laptop he moves to its front corner and shrinks so his helmet stays below the display |
| The same, stacked layout (phones) | steps **forward first, then in**, round the laptop's corner, to stand in front of its right half (x 0.36, scale 0.95) while the camera closes in on the display |
| Tapped or clicked | turns to the visitor, **cheers** and hops (1.3 s); not while he is in the air |

The push-in is eased with a 90 ms lag, so wheel steps don't show. After a jump
straight to a chapter it waits until Thock has landed.

## On the landing screen

- Turns toward the pointer (yaw ±0.5 rad, pitch −0.05…0.08) with a 0.3 s lag;
  pupils look at it. Without a pointer he looks around slowly.
- Waves about 0.9 s after the page opens, then every 6–10 s waves (60%) or
  glances up (40%). Tapped or clicked, he looks at you, cheers and hops.

## The floating props

They never spin all the way round: both always show their face. Each motion
starts from the still pose (the poster's), so the swap from poster to live 3D
doesn't show. They share a 4.6 s rhythm and take turns: the cursor clicks (first at
2.2 s), and half a beat later the clapperboard claps (first at 4.5 s).

| Prop | Motion |
| --- | --- |
| Clapperboard | sways gently (yaw −0.4 ± 0.2 rad) with its stick open at 0.4 rad; to clap, the stick lifts 0.16 rad (0.22 s), snaps shut (0.08 s), stays down 0.55 s and opens again (0.65 s); the knock runs through the board and dies away |
| Cursor | sways gently (yaw −0.3 ± 0.24 rad); every 4.6 s it **clicks**: a 0.4 s dip toward its tip and a thin ink ring that opens from the tip and fades |
| Both | bob by 6% of their size, at different paces |

## Squash and stretch

Body scale `(1 − 0.45s, 1 + s, 1 − 0.45s)` from a spring (stiffness 240,
damping 16) toward the pose's target; landings add a kick so they overshoot and
settle. Mitts ease to their targets at rate 18; face values at 16.

## Jumping to a section

A nav link, a landing card, "Skip to work", "See Thock jump again": a jump of more than two and a
half screens **lands at once**, and so does arriving at an address like `/#work`. Shorter ones scroll
smoothly. (Until 1.3.0 the long ones raced through the whole story for 1.4 seconds, because
`behavior: "auto"` means "as the CSS says", and the page scrolls smoothly. Say `"instant"`.)

## After the walkthrough

Titles, project frames and text, the visuals, skills, roles and contact cards **rise into
place** as they come up the screen: 40 px (project frames 72 px) and a fade, over
the first 180–260 px of their entrance; neighbours in a row start 24 px apart. It
is tied to the scroll by CSS view timelines (no script); browsers without them
show the page as it is.

## Dragging sideways (the film's playhead, the handle between two pictures)

One hook does both (`useSideDrag` in `src/ui/shared.tsx`). A mouse takes hold at once. A finger may
only be scrolling the page, so nothing moves until it has gone 5 px sideways, and more sideways than
down; a finger that starts to scroll is let go, and a tap puts the handle where it landed. The
handle follows the pointer directly, without easing.

## The demo film (Visuals)

A real video, not a live scene: nothing 3D runs for it. It is fetched when the section is
about a screen away, plays while at least half of it is on screen, loops, and stops when
it leaves. The visitor can pause it (it then stays paused) and drag the playhead (see above).
Letting go carries on playing if it was playing. What happens in
it: [04-sections](04-sections.md#the-demo-film). In the film, titles rise from behind an
edge in 0.34 s, the second line about 0.12 s after the first, and every shot has the same
slow push in.

## UI transitions

| What | Duration | Easing |
| --- | --- | --- |
| Fan cards (move, tilt, colour) | 0.7 s transform, 0.5 s colour | `--ease` cubic-bezier(0.22, 1, 0.36, 1) |
| Chapter copy changing | out 0.25 s, in 0.45 s after 0.1 s (10 px up, fade), in place | `--ease` |
| Section bar | in 0.45 s, out 0.3 s (slides from above) | `--ease` |
| Case study opening | 0.4 s rise | `--ease` |
| Posters → live scene | 0.5 s fade | `--ease` |
| Hovers (pills, buttons), only where there is a hover | 0.2–0.3 s colour | default |
| The centre card's arrow on hover | 0.3 s, 4 px down | `--ease` |
| Press (any control held down) | 0.15 s to 96% | default |
| "Keep scrolling" arrow | 1.6 s loop, 4 px | `--ease` |

## Reduced motion (`prefers-reduced-motion: reduce`)

- CSS: smooth scrolling off, all CSS animations and transitions off.
- 3D: no jump and no cartwheel; landing and workspace **cross-fade** (Thock fades
  with the landing screen, the workspace fades in as its panel arrives); no
  breathing, blinking, waves, hops, cheers, reaches, prop motion, pointer
  following or camera drift; the camera push-in becomes a cut.
- No arrivals after the walkthrough; the section bar appears without sliding.
- The demo film waits on its poster until it is played.
