# The keyboard page

`/keyboard`: Adrian's CV as a small game, and where Thock falls to after five hits. What it looks like and how
it plays is in [design/specs/09-keyboard.md](../design/specs/09-keyboard.md); this doc is about the code.

It began as an artifact on claude.ai ("Adrian Anchelo Keyboard Portfolio", one long HTML file with three.js
r128). For 1.4.0 it was rebuilt here in TypeScript and React on the site's own three.js, Thock, tokens and CV
data. The artifact is unchanged, and nothing is loaded from it. Why it is done this way:
[decisions/0009](decisions/0009-keyboard-page.md).

## Pieces

| File | Role |
| --- | --- |
| `src/app/keyboard/page.tsx` | the route: its two fonts, metadata, structured data |
| `src/app/keyboard/keyboard.css` | every style of the page. All of it is inside `.kb` and every class starts with `kb-`, because Next.js leaves the stylesheet in the document when the visitor goes back |
| `src/keyboard/sections.ts` | the seven sections: key, name, colour, address |
| `src/keyboard/cv.ts` | the CV line by line, without its line about AI tools. What the main page also says (name, dates, contact, keywords) comes from `src/content.ts` |
| `src/keyboard/words.ts` | every other word: buttons, hints, controls, the address |
| `src/keyboard/session.ts` | what the visitor is doing: `view` (mode, open section, hint, sound…) and the functions that change it, the history included |
| `src/keyboard/ui/` | React: `keyboard-page.tsx` (the root), `panel.tsx` (an open section), `pages.tsx` (the seven of them), `years-chart.tsx`, `bits.tsx` |
| `src/keyboard/companion.ts` | Thock beside the text of a section |
| `src/keyboard/sound.ts` | every sound, made with Web Audio; no files |
| `src/keyboard/handover.ts` | the few things the main page needs: how many hits, whether he is falling, the 3D chunk |
| `src/keyboard/world/` | the 3D: `world.ts` builds it and runs the loop; `board` (keys, springs, light), `physics`, `char` (rules of the game), `anim` (how he looks), `input`, `cam`, `fx`, `fracture`, `daylight`, `guide` (the hints), `label`, `arrival` (falling in), `config`, `util` |
| `src/ui/way-down.tsx` | on the main page: counts the hits, fetches ahead, raises the curtain, changes the page |

**Who knows what.** The session knows what the visitor wants and nothing about 3D. React draws its `view`. The
world attaches itself when it has loaded, plays the scenes the session asks for (`travel`, `inside`,
`surface`…) and reports back (`breaking`, `opening`, `surfaced`…). Without a world the same calls open the same
pages, only without the show. So the page works before the 3D is there, without it, and with reduced motion.

## The way down, step by step

1. `src/scene/stage.ts` hears a press and release on Thock and calls `way.hit()`. The first hit prefetches the
   route, the 3D chunk and the sound (about 170 KB, so that nobody waits for it later).
2. The fifth starts the fall. It also starts the audio: browsers only allow that during a click, and this is the
   last one before he lands.
3. When he is out of the picture, `way.follow()` raises the curtain, and once it covers the screen
   `router.push("/keyboard", { scroll: false })` changes the page. It is a soft navigation: same document, so
   nothing flashes, and three.js is already there. A `#section` in the address is dropped first, or the main page
   would go there when the visitor comes back, instead of to the spot they left.
4. `createSession(handover.falling)` starts with the words hidden, and the world plays `arrive()`.

Next.js keeps the page a visitor leaves in memory (React's `<Activity>`): hidden, its effects cleaned up, its
state kept. That is why Back finds the main page exactly as it was, and why the following has to hold:

- Each 3D scene has a **canvas of its own**, and lets go of the graphics card when its page is hidden
  (`forceContextLoss()`). Never reuse a canvas for a second renderer.
- `keyboard-page.tsx` puts `bfcacheId` on the game as its `key`: Back and Forward return to the game as it was,
  falling in again starts a new one.
- Whatever the page does to the document (`html[data-page]`, the colour of the browser's bar, listeners) is
  undone in the effects' cleanup.
- `handover.falling` is only good for one arrival.
- Next.js only comes back to history entries that carry its state, and a plain `#about` link makes one without.
  `site.tsx` gives those entries the page's own state. Before that, Back from here to an address with a `#section`
  changed the address and left the keyboard on the screen.

## The address

An open section is `/keyboard#about`, one step after the board in the browser's history, so Back closes it.
`history.state.board` says that the board is right below (a section opened from a link has nothing below it);
`history.state.fell` says that the main page is, for "Back up to the site". The tabs replace the entry.

## Stepping the game by hand

Under `npm run dev` the page has a hook for checks and captures on computers too slow to play in real time. It
doesn't exist in a build.

```js
__keyboard.hold()                 // stop the clock; hold(false) lets it run again
__keyboard.session.start()
__keyboard.char.placeOn(__keyboard.board.key("KeyP"))
__keyboard.advance(0.5)           // half a second, then draw
__keyboard.daylight.set("night"); __keyboard.setLook(__keyboard.daylight.look())
```

Real key presses still count (`page.keyboard.press("Space")`, then `advance`). `scripts/design-frames.mjs` is an
example.

## Recipes

**The CV has changed.** Replace `public/cv.pdf`, then `src/content.ts` (as before) and `src/keyboard/cv.ts`:
`roles`, `degree`, `cvProjects`, `focus`, and `skillGroups`, where every keyword of the three projects has one
place. Keep the CV's own sentences here, with its punctuation adapted to the site's rules (`docs/content.md`),
and leave out whatever it says about AI tools.
The years chart, the skill letters and "Copy the CV as text" follow by themselves. Then `npm run copy`.

**Another section.** A line in `sections.ts` with a free letter key, a colour in `design/tokens.json`
(`color.keyboard`, then `npm run tokens`), a page in `ui/pages.tsx`, and its pictures (below). "All seven" is
written in `words.ts` and counted in `scripts/copy-check.mjs`.

**How many hits.** `LAST_HIT` in `handover.ts`; what the ones before it do is `ROCKS` in `stage.ts`.

**How the game feels.** The constants at the top of `world/char.ts` (speed, gravity, jump, slam, and the two
margins of error). Play it after every change; most of them were found by playing.

**A sound.** A line in `sound.ts`. Everything is a tone or a burst of noise with a short envelope.

<a id="pictures"></a>
**The pictures.** `public/keyboard/*.webp` came with the artifact and no script here makes them: one per section
with Thock in it, its twin `-away` without him, and `thock.webp`, his 17 poses in cells of 6 × 3. If he changes,
they have to be rendered anew with the same framing; the positions of his feet in them are `SCENES` in
`companion.ts`.

## Performance

- The page is usable before its 3D has loaded: the sections open, only the board is missing.
- The scene is built in steps, its shaders are compiled before the first frame, and everything a slam needs is
  in the scene from the start, so the first slam doesn't stutter.
- The physics run at 120 steps a second, whatever the screen does. A slow device gets fewer pixels, then no cast
  shadows (`govern()` in `world.ts`), each only if it really helps.
- While a section covers the board, nothing is drawn.
