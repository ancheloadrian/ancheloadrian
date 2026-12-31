# 0002 · Plain three.js in one imperative stage, not React Three Fiber

**Context.** The 3D (Thock, the MacBook, props) is placed every frame from DOM
measurements and the scroll, with springs and timed behaviours. Variant 3 of
Adrian's portfolios used React Three Fiber; this one was built with plain
three.js inside the artifact.

**Decision.** Keep plain three.js: `createStage()` in `src/scene/stage.ts` owns
the renderer and the frame loop; React only mounts it and passes DOM refs.

**Consequences.**
- No React reconciliation per frame; full control of the loop, pausing, and the
  layout-driven placement.
- One less large dependency.
- 3D code reads as classes and functions rather than JSX; contributors used to
  R3F need to read `docs/scroll-and-3d.md`.

**Revisit if** the scene grows many independent interactive objects where
declarative composition would clearly be simpler.
