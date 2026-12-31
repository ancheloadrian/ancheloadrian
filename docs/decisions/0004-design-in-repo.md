# 0004 · Design lives in the repo

**Context.** There is no Figma file; the design was made in code. Adrian wants the
design files kept up to date with every frontend change, and Claude Code does
most of the work.

**Decision.**
- `design/tokens.json` is the source of truth for values; `npm run tokens` writes
  the CSS and TypeScript the code imports. Values never start in code.
- Specs (`design/specs/`, `design/3d/`, `design/characters/`) describe composition
  and behaviour with the real numbers and are edited with the code.
- Frames are captured from the running site (`npm run design:frames`), so they
  can't drift from what ships.
- CLAUDE.md, the `design-sync` skill and the Stop hook make "update design/ in the
  same session" the default.

**Consequences.**
- Design review happens on frames in git diffs.
- Frames are binary files: recapture only the states a change affects.
- A designer who wants Figma would import the frames and tokens; there's no round trip.

**Revisit if** a designer joins and owns a design tool file: then the tool becomes
the source for tokens and the pipeline reads its export.
