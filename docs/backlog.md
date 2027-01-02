# Backlog

Things noticed but not done. Take one, and when it's done, move it into the
version entry. Add new ones at the bottom with the date.

## Before launch

- [ ] Ask Adrian whether Royal Crown Bearings may be shown (client permission).
- [ ] Add the visuals to the CV: the site offers video, images and 3D, and the CV mentions none.
- [ ] Ask Adrian whether the CV should stop mentioning AI too. The site doesn't any more, but the PDF people
      download from it still says "Used Claude Code and Codex to support development, debugging, and code
      review." and has them among the Herth+Buss keywords (1 January 2027). Only he can change that file.
- [ ] Put the site on ancheloadrian.com, with `www` leading to it (see `docs/deployment.md`).
- [ ] Look at the site on a real iPhone and a mid-range Android phone (so far it was
      checked in a browser at phone sizes, with software graphics).
- [ ] Play the keyboard page on those phones and on a laptop, with the sound on: the game is ported from Adrian's
      artifact and checked step by step, but nobody has played this version by hand yet.
- [ ] Watch three to five people who have never seen it use it on their own phones: find
      out what Adrian does, open the live project, get the CV, contact him. Note where
      they stop.

## Ideas

- [ ] Adrian's own work for Visuals, in place of the demos with Thock (he is happy with them for
      now): two or three clips, a picture before and after, and a 3D model.
      How to swap them in is under "Visuals" in `docs/content.md`.
- [ ] A photo of Adrian for the structured data (Google suggests one for profile pages).
- [ ] A small sound on his landing by the laptop, off by default (on the keyboard page he has one).
- [ ] A share card of its own for `/keyboard`; for now it shows the site's.
- [ ] A script for the pictures in `public/keyboard/`, so that they follow when Thock changes.
- [ ] Numbers in the project outcomes (response times, orders, users), if Adrian can share
      them: they are the most convincing thing the work rows are missing.
- [ ] A shorter walkthrough: it is still about seven screens of scrolling. Two steps per
      chapter instead of four would halve it.
- [ ] Real screenshots for the client projects, if a client agrees
      (`preview: { type: "image", … }` in `content.ts`).
- [ ] Unit tests for `src/timeline.ts` (scroll → story values) and Thock's pose
      functions; a Playwright smoke test that the scene goes live.
