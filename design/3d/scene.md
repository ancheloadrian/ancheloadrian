# 3D scene

The first part is about the main page's scene; [the keyboard](#the-keyboard) is a world of its own.

Code: `src/scene/stage.ts` (placement, timeline, behaviour), `src/scene/lighting.ts`,
`src/scene/macbook.ts`, `src/scene/props.ts`, `src/scene/thock.ts`, `src/scene/projection.ts`
Posters: `src/posters.ts` → `npm run posters` → `public/posters/`

## One layer, placed by the layout

A single full-screen WebGL canvas sits sticky above the landing screen and the
walkthrough (`.stage`, `aria-hidden`, lets every tap through). Nothing in 3D has a
fixed screen position: every frame, the DOM slots on the landing screen
(`data-slot="thock" | "float-a" | "float-b"`) and the walkthrough panel are
measured and turned into world positions and sizes. Move or resize a slot in
CSS and the 3D follows. The canvas scrolls with the page until Thock takes off,
then pins (see [06-motion](../specs/06-motion.md#the-3d-layer-and-the-scroll)).

- Camera: perspective, FOV 15°, at z = 16 looking at the origin (a long lens, so
  objects keep their shape across the screen).
- Pixel ratio up to 2, capped to about 5 million pixels. A device that can't hold
  45 frames a second gets a softer picture (80%, then 65% of the resolution)
  instead of dropped frames.
- Tone mapping: Neutral, exposure 1; output sRGB; transparent background.

## Light (`lighting.ts`)

| Light | Colour | Intensity | From |
| --- | --- | --- | --- |
| Room environment (PMREM) | – | scene 0.82 | everywhere (glossy toy look) |
| Key | #fff3e6 warm | 2.1 | upper left front (−1.6, 2.2, 2.4) |
| Rim | #e9f0ff cool | 2.4 | upper right behind (2.2, 1.4, −2.0) |
| Under | #ffe9d6 | 0.35 | below front (0.4, −2.0, 1.2) |

Thock's materials take their own, lower environment levels (body 0.3, red 0.36)
so the room light doesn't wash his red out to salmon; the laptop takes the full
environment.

## The workspace (laptop space; origin = base centre, y up)

- Turned toward the camera: pitch 19°, yaw 14°. Fitted into the panel with 7%
  padding (5% in the stacked layout), then pushed in for the chapters: +8% and a
  sideways nudge toward the display on wide screens (30% of the way), always level with the
  panel's middle, or the laptop hangs low under an empty top; in the stacked layout a **close-up**:
  yaw 6°, the lid and Thock in front of it fitted to 93% of the panel's width and
  92% of its height.
- **MacBook** (Space Gray, MacBook Pro–like, no logo): two-part aluminium case
  with a dark seam (#8a8d92 metal, roughness 0.36); black keyboard well with
  legended keys drawn once at the real layout and sampled by each key; speaker
  grilles both sides; glass trackpad with a hairline border; ports on the left;
  dark hinge cover; lid open 106°; black glass display (#040506) with a gasket,
  a notch and glare. The display shows the HTML screen (960 × 600) mapped with
  `matrix3d` (`projection.ts`).
- Shadows: a soft rectangle under the laptop (opacity 0.42) and a soft round one
  under Thock's feet (0.3 once he has landed).
- **Thock**: on the desk to the right of the laptop at x 1.5, z 0.2, yaw −38°,
  scale 2.05 (about 1.1 units tall, roughly 80% of the open lid). During the
  chapters: x 1.3, z 0.4, scale 1.85, then fitted to the panel: slide toward the
  laptop; if there's no room, stand by its front corner, small enough that the
  helmet stays below the display. Stacked layout: he walks round to the front
  (x 0.36, scale 0.95, yaw −30°, just in front of the base), clamped so that his
  waving mitt stays 8 px inside the panel.

- When Thock is knocked off he falls **in front of** the laptop: for the fall he is moved 30% of the way
  toward the camera and made 30% smaller, which looks the same and passes in front of everything.

## Props

![Props sheet](props-sheet.png)

`npm run design:props` renders the sheet from the live code: the two landing props
through their idle motion, then the seven card objects on paper and on lime.

| Prop | Where | Look |
| --- | --- | --- |
| Clapperboard | landing, slot `float-a` | a white slate (1.62 × 0.98, 0.34 deep) with a raised lime play mark, a fixed striped stick on top of it and a second one that opens on a pin at its left end (0.4 rad at rest); ink sticks, five white stripes each, leaning opposite ways so they meet in arrows when it shuts |
| Lime cursor | landing, slot `float-b` | the pointer from the laptop screens as a chunky slab (0.46 deep, rounded corners): lime face, ink rim |
| UI card, `</>` brackets, database, paper plane, frame of film, picture (two peaks under a lime sun), cube (one lime face) | objects on the landing's cards (posters only) | Design, Frontend, Backend, Delivery, Video, Images, 3D; white and ink with a lime detail and ink rims, so they hold up on the lime card |

House style: a coloured **face with an ink rim** (`slab()` in `props.ts` gives the
flat faces one material and the walls and bevels another), like a sticker with
thickness. Rules learned the hard way:

- Never let two faces share a plane (the first cursor's rim and body did, and
  flickered as it turned).
- A prop must be named at a glance by someone who has never seen the site. The ball
  bearing that floated here before was a good model of the wrong thing: people saw a
  ring.
- Never spin a flat object all the way round: it goes edge-on and disappears.
  Sway it instead (see [06-motion](../specs/06-motion.md#the-floating-props)).
- A prop is about 2 units across; its slot's height is `PROP_SPAN` = 2.3 units.
  The stage scales by that and the posters frame it, so still and live line up.

Landing props fly up and shrink away as the story starts (intro 0 → 0.4).

## Posters

`src/posters.ts` renders the stills the page shows before WebGL is ready or
without it, from the same scene code: Thock in his landing pose (600 × 510, his
box exactly), clapperboard and cursor in their still pose (320², framed exactly like
their slots), the seven card objects (420²), the
workspace (1500 × 1200) plus the display's corners in it
(`src/generated/poster-work-quad.json`), and the two pairs of pictures to compare in Visuals
(1200 × 900; keep the subject out of the top and bottom twelfth, which wide screens crop).
Before and After are one pose: the snapshot is the same render shrunk to 132 × 99 and spoiled.
Mesh and Finished are too: `asMesh()` swaps every part for a paper-coloured solid with ink
lines along its own grid. Re-run `npm run posters` (with
`npm run dev` running) after changing Thock, the props, the laptop, the light
or the landing/workspace poses.

## The demo film

`src/film.ts` films the same Thock, props and light for the Visuals section: a camera of
its own (FOV 15°, 16 units away, creeping in 0.7), Thock on a stand tipped 0.16 rad toward
it with a soft round shadow, clouds cut like the props (white face, ink rim). It runs only
on the dev page `/dev/film`; `npm run film` draws it frame by frame and encodes
`public/video/demo.mp4`, its poster and the small frames on the timeline (needs `ffmpeg`).
Re-run it after changing Thock, the light, the UI card or the paper plane. What happens in
it: [04-sections](../specs/04-sections.md#the-demo-film).

## The keyboard

Code: `src/keyboard/world/`. What it looks like and how it plays: [09-keyboard](../specs/09-keyboard.md).

- **Units**: one key (1u, 19.05 mm) is 2 units; the board is 15 × 5 keys around the origin, key tops at y 1, the
  desk at −1. Thock is 0.535 tall, the size he has everywhere, so a key is nearly four times as wide as he is.
- **The board**: a 60% ANSI layout, 61 positions. Keycaps are rounded rectangles that taper to a softer top
  (0.56 between two tops, 0.14 between two bases); their letters are painted at 128 px a unit and lie on top. Every
  key sits on a spring (stiffness 520, damping 22), so steps, landings and slams run through the board as waves.
- **Camera**: orthographic, 30° round and 38° up. The title shot shows the whole board where it fits; while
  playing it follows Thock a little ahead of where he runs.
- **Light**: one sky light and one sun with cast shadows (2048², 1024² on phones), and the keyboard's own
  backlight, which the plate, the skirts of the caps and the desk pick up in their shaders, with the rings of a
  slam and the lamp Thock carries at night. Three looks (day, gold, night) are blended by the clock in Colombo.
  Two point lights, for the open switch and for the flash of a hit, are always in the scene and dark until they
  are needed: adding one at the first slam would compile every shader again at the worst moment.
- **Breaking**: the cap is cut into solid pieces along rays from the point that was hit. At first they are only
  pulled a hair apart, so that light leaks through the cracks; then they fly, with a little physics of their own,
  and on the way out every piece travels home again.
- **His size on the way in**: he starts at 24% of the screen's height and shrinks as something does that falls
  away from you, although the camera has no perspective.
- **Slow devices**: fewer pixels first (78%, twice), then no cast shadows, each only if it really helps.
