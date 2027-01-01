# Scroll story and 3D: how to change them safely

Design-side description: `design/specs/06-motion.md`, `design/3d/scene.md`,
`design/characters/thock.md`. This doc is about the code of the main page's 3D; the keyboard page has a
world of its own (`keyboard.md`).

## Pieces

| File | Role |
| --- | --- |
| `src/timeline.ts` | `measure()` reads slots, segments and the panel; `compute()` turns `scrollY` into story values each frame; `syncTimeline()`, `subscribe()`, `getTimeline()`, `getLayout()`, `panelOnScreen()`, `scrollToChapter()`, `scrollToId()`; `TAKEOFF`, `STACKED_QUERY`. |
| `src/scene/stage.ts` | `createStage()`: renderer, camera, studio, Thock, MacBook, props; the frame loop; `WORK` and `COMPACT` (workspace arrangement, wide and stacked), `HERO_LOOK`, `P_TO / P_LAND / P_END` (jump schedule), `thockSpot()` + `fitSpot()` and `compactSpot()` + `maxSpotX()` (keep him in the panel), `workspaceExtent()`, `closeExtent()`, `fitCanvas()`, `govern()`; hits on Thock (`onThock()`, `ROCKS`) and his fall (`TIP`, `TIPPED`, `GRAVITY`, `TURN`). |
| `src/scene/thock.ts` | `Thock` class: model, materials, `flight` (scroll-driven jump pose), `wave()`, `cheer()`, `hop()`, `point()`, `knock()`, `squeeze()`, `lookAtWorld()`, `lookAt2D()`, `crown()`, `fadeLegends()`; `puzzled`, `teeter`, `plunge`, `tumble`. `update()` works out the main page's pose and applies it; the game writes its own with `rest()` and `apply()`. |
| `src/scene/macbook.ts` | `MacBook`: model, `setLid()`, `screenQuad()` (display corners for the HTML screen), `softShadowTexture()`. |
| `src/scene/props.ts` | the clapperboard and the cursor with their idle motion (`poseClapper()`, `poseCursor()`), and the objects on the landing's cards (`FAN_OBJECTS`). |
| `src/scene/lighting.ts` | renderer settings and the studio (room environment + 3 lights). |
| `src/scene/projection.ts` | `quadMatrix()`: the CSS `matrix3d` that maps the 960 × 600 screen onto four points. |
| `src/ui/process.tsx` | `<Stage>` mounts the stage; `StaticWorkspace` is the no-WebGL panel. |
| `src/film.ts` | the demo film for Visuals, shot with the same Thock, props and light. Dev-only: the page loads the finished MP4. |
| `src/posters.ts` | the stills: Thock, the props, the card objects, the workspace, and the pairs of pictures to compare in Visuals (`asMesh()` draws him as a mesh). Dev-only as well. |

## Keeping the 3D locked to the page

A canvas that is pinned while the page scrolls has to be redrawn at the new scroll
position every frame, and on a phone the page always moves first: the 3D trails it.
So:

- `.stage` is `position: sticky; top: calc(var(--lead) * -1)` and `--lead` taller than
  the screen, with `--lead` = `TAKEOFF` × the landing's height (set by `measure()` on
  `[data-story]`). For the first `--lead` px the canvas **scrolls with the page**, so
  anything standing still on the landing needs no redraw to stay put. It pins at the
  moment Thock takes off.
- All stage maths is in **canvas pixels**: `canvasTop` is where the canvas is on
  screen; subtract it from any viewport position. While the canvas travels, a landing
  slot's position in canvas pixels doesn't change.
- `syncTimeline()` runs at the start of the frame, so the scene never draws from
  last frame's scroll values.
- The canvas is sized in `lvh` and the layout in `svh`, so a phone's browser bars
  sliding away changes neither. Resizes are handled inside the frame
  (`fitCanvas()`), never from a ResizeObserver: that runs after the frame has been
  drawn and leaves a blank one.

## Loading, slow devices, lost graphics

- three.js and the scene are a separate chunk, loaded after the first paint; the
  posters stand in. `createStage()` hands the main thread back between its heavy
  steps (`breathe()`) and compiles shaders before the first frame.
- `govern()` watches the frame rate. Slower than 45 fps for about ¾ s → the canvas
  drops a step of resolution (`SHARPNESS`); if that didn't help, the step is taken
  back and it stops trying. It is off under automation (`navigator.webdriver`), so
  captures stay sharp.
- `webglcontextlost` → posters; `webglcontextrestored` → `<Stage>` aborts the old
  stage and builds a new one. Everything the stage registers hangs off
  `o.signal`, so aborting it cleans up.

## Frame loop order (stage.ts)

1. Bring the timeline and the canvas size up to date; smooth `intro` (60 ms) unless
   reduced motion.
2. Fit the workspace into the panel (`panelOnScreen`), push in for chapters (`close`,
   eased 90 ms, held back until Thock has landed).
3. Thock's workspace spot (`thockSpot` + `fitSpot`; stacked layout: `compactSpot` +
   `maxSpotX`) and yaw (turns to the camera for greetings, glances and taps).
4. Thock's landing pose from the `thock` slot (soles at the slot's bottom centre).
5. The jump: pose parameter `flight` from `intro`; arc; cartwheel axis toward the camera.
6. Eyes: pointer (landing), camera (waving, tapped), screen focus (working).
7. Props, laptop lid, HTML screen transform, panel clip, reduced-motion fades, render.

Between 5 and 6 comes his fall, if he has been hit five times. It is the one thing in the stage that runs on the
clock: it takes the pose the scroll has given him and adds to it, so it starts from wherever he is.

DOM writes go through the `dom` cache, so a still scene writes nothing. The layer
hides itself while the story is off-screen (rendering pauses then) and comes back
with the first fresh frame; keep that if you restructure the loop.

## Recipes

**Move Thock on the landing screen**: change `.slot-thock` in `globals.css`
(desktop and the ≤ 760 px block). His soles go to the slot's bottom centre and his
height to the slot's height; keep the slot's aspect at 0.63 / 0.535. Then
`npm run posters` (his still is framed by the slot) and recapture `landing` frames.

**Change the jump timing**: `P_TO`, `P_LAND`, `P_END` in `stage.ts`; Thock's pose
windows inside `Thock.update()` (crouch, up, tuck, fall, land as functions of
`flight`). Keep everything a pure function of scroll so it plays backwards.

**Change where he stands at the laptop**: `WORK.thock` / `WORK.thockClose` (wide),
`COMPACT.thock` (stacked); check desktop, 1024 × 768 and phones 390 × 664 and
375 × 553 through the whole push-in (the `hold` segment), not only at its end.

**Add a behaviour**: add a method on `Thock` that sets a timed state, read it in
`update()`, trigger it from the stage on a timeline event; skip it when
`reduced` is true.

**Change what hits do**: `LAST_HIT` in `src/keyboard/handover.ts`, `ROCKS` and the fall's constants in `stage.ts`. Try
it on the headline, in the middle of the jump and beside the laptop, on a phone too: he has to go over to a side
with room, and never under the laptop's display, which is HTML on top of the canvas.

**Change his look**: model and materials in `thock.ts`, colours in
`design/tokens.json` (`color.thock`) → `npm run tokens`. Compare against
`design/characters/reference/thock-profile-still.jpg`. Then `npm run design:thock`,
`npm run posters`, `npm run film`, recapture frames, update `design/characters/thock.md`.

**Change a prop**: `props.ts`; keep it about 2 units across and facing the visitor,
start its motion from the still pose at t = 0. Then `npm run design:props` and look at
the sheet, `npm run posters`, and `npm run brand` (the share card uses the stills).

**Change the demo film**: the words and cut points are `video.film` in `content.ts`, what
happens in each shot is in `src/film.ts`. Watch it live on `/dev/film` (it loops), then
`npm run film`.

**Change the laptop**: `macbook.ts`; if the display moves, `screenQuad()` must still
return its corners (the HTML screen and the no-WebGL poster depend on it). Re-run
`npm run posters`.

## Performance rules

- One renderer, one canvas; no post-processing. Pixel ratio ≤ 2 and ≤ ~5 MP.
- Build geometry once; per-frame work is transforms and a few uniforms.
- Don't allocate in the frame loop (reuse vectors and quaternions).
- Check: the landing stays smooth while scrolling on a mid-range phone.
- The main page stays in memory while the visitor is on the keyboard page. The stage is taken down with its canvas
  then, and `timeline.ts` stops its loop when nobody listens: keep it that way.
