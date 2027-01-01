# Testing

There are no unit tests yet; the site is checked by the commands below and by
looking at it. The `visual-qa` subagent runs the visual part and reports back.

## Every change

```bash
npm run check     # tokens in sync, types, lint
npm run build     # must stay "○ /  (Static)"
```

## Every copy change

```bash
npm run copy              # punctuation, nothing in the first person, nothing about AI; title, headings, alt texts, structured data
npm run copy -- --all     # then read it all once, in page order
```

## Visible changes: the QA matrix

Run with a server up (`npm run dev`, or `npm run build && npm start` for exact
production output):

```bash
npm run design:frames            # everything, or e.g.: npm run design:frames landing phone
```

Then open the changed frames and compare them with the previous ones (git shows
the image diff). Check:

| Where | Look for |
| --- | --- |
| Landing, every size | Thock's soles on the cap line of "ADRIAN!", nothing overlapping the tagline or "MEET", all five nav pills whole, no horizontal scroll |
| Mid-jump | Thock visible on screen the whole way (not off the top) |
| Workspace and each chapter, every size | title or tabs, copy, steps, buttons and note all on screen; Thock fully inside the panel, never over the laptop's display; the screen shows the right step; the copy block doesn't jump between chapters |
| Work → contact, case study | no 3D left over the sections; cards and buttons line up; diagrams readable |
| Visuals | the film and its timeline whole on the screen; clips, titles and playhead line up; the introduction level with the top of the frame, Video's button with its bottom; Images and 3D level with each other; the handle clear of Thock's face |
| Between sections | the same distance everywhere (`--space-section` twice); no hole beside a short column |
| No WebGL (`desktop-nowebgl-*`) | posters in the same places; the HTML screen pinned on the workspace poster |
| Reduced motion (`desktop-reduced-*`) | no jump; cross-fade; nothing moving on its own |
| Thock's fall (`*-17-*`) | he is in front of the letters and the cards, whole, and inside the screen |
| The keyboard page (`*-18-*` to `*-30-*`) | no piece of the interface over another or cut; Thock clear of the line at the bottom and of the touch controls; the label whole; in a section, Thock on a ledge and never over a word |

Also try by hand for interaction changes:

- **Keyboard only**: Tab through the page (the skip link shows first), ←/→ on the tabs, the
  fan, the film's playhead and the handles between two pictures; open a case
  study (focus moves in), Escape (back to the same link).
- **The five hits**: on the headline, in the middle of the jump and beside the laptop, with a mouse and with a
  finger. He falls in front of everything to a side with room, the curtain comes up, he lands on the space bar with
  a sound, and the title card appears. Then "Back up to the site": the same spot, Thock on his feet. Then the
  browser's Forward (the game as it was), Back, and five more hits (a new game). Once more after clicking a nav
  link and scrolling back up, because a `#section` in the address makes a different history entry.
- **The keyboard page**: play it. Walk off an edge, jump a gap, slam a plain key and a coloured one, slam Fn, open all
  seven. Open a section from the top, go on with the tabs, close it with Esc and with the browser's Back; reload
  `/keyboard#skills`. Then the same with a finger, upright and sideways.
- **A case study both ways**: open it from its row, go on to the next, then Back (the same spot, the
  same title in the tab, without loading the site again); also with `/#work` in the address. Then open it in a new tab, and reload
  one that is open: a page by itself, with a footer whose links lead home.
- **A real phone**, if you can: the first scroll while the browser bars slide away
  (nothing may jump), swipe the fan, tap Thock, scroll up in About (section bar).
- **The pictures to compare**: drag with a mouse and with a finger, tap; scroll the page with a
  finger that starts on them (the page moves, the handle doesn't).
- **Jumps**: a nav link, the landing's centre card (Video, Images and 3D go to their own blocks), a tab, Top, Skip, a case study and
  the browser's Back. Long jumps land at once; none races through the story.
- **The film**: it plays when it comes on screen; pause, scroll away and back (still
  paused); drag the playhead with a mouse and with a finger; scroll the page starting on the
  tracks (the page moves, the film doesn't).
- **Sizes** the frames don't cover: see `design/specs/07-responsive.md`.

Use a phone's real viewport, not its screen: 390 × 664 for an iPhone 14 in Safari
with its bars showing. Most layout problems found for 1.1.0 were invisible at
390 × 844.

Two things only show with the 3D under stress, from the browser console:
`document.querySelector(".stage-canvas").getContext("webgl2").getExtension("WEBGL_lose_context")`
(call `loseContext()`: the posters appear; `restoreContext()`: the scene returns), and
CPU throttling in the performance panel (the picture softens, the scroll stays smooth). On the keyboard page
(`.kb canvas`) a lost context turns the card into the menu until the 3D is back.

The game can be stepped by hand under `npm run dev`, which is how to check it where there is no graphics card
(`docs/keyboard.md`).

## Console

`next dev` forwards browser errors to the terminal; the Next.js MCP server's
`get_errors` shows them too. A change isn't done while the console has errors.

## Before release

All of the above, plus `docs/deployment.md`'s checklist.
