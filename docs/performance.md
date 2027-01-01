# Performance

## Budgets

| Thing | Budget | Now (1.4.0) |
| --- | --- | --- |
| Client JS before the page is usable | keep under ~200 KB compressed | ≈ 164 KB gzip (1.3.0: 160); a case study's own page ≈ 153 KB, without the 3D; the keyboard page ≈ 163 KB |
| The 3D chunk, loaded after the first paint | keep under ~200 KB compressed | ≈ 160 KB gzip (three.js and the scene; 1.3.0: 153, measured the same way); on the keyboard page ≈ 169 KB |
| The first hit on Thock | ≤ 200 KB, and nothing before it | 168 KB: the keyboard page's code, styles and fonts. The rest of the way down loads nothing but pictures |
| The keyboard page's pictures | each ≤ 60 KB WebP, loaded 2.5 s after the page | 14–23 KB each, Thock's poses 61 KB; 194 KB for all |
| Poster stills | each ≤ 60 KB WebP | 5–45 KB |
| The pictures to compare in Visuals | each ≤ 60 KB WebP, loaded only near their section | 16–51 KB, 140 KB for the four |
| The demo film | ≤ 1 MB, fetched only when its section is about a screen away | 789 KB (H.264, 1280 × 720, level 3.1), poster 36 KB, four small frames of 4–6 KB |
| Fonts | two variable latin files, preloaded by next/font; the keyboard page's own on that page only | Host Grotesk 20 KB, JetBrains Mono 40 KB; M PLUS Rounded 1c 3 × 21 KB, IBM Plex Sans 48 KB |
| WebGL | one canvas at a time, pixel ratio ≤ 2 (on the keyboard page 1.75 on phones) and ≤ ~5 MP, no post-processing | as stated; slow devices drop to 80%, then 65% of the resolution |
| Draw calls per frame | under ~100; on the keyboard page under ~250 | ≈ 30 on the landing (62,000 triangles), ≈ 40 at the laptop; ≈ 220 on the keyboard (92,000 triangles), because every key moves by itself and the shadows draw it a second time |

Measured with `next start` in headless Chrome (`renderer.info`, gzipped script sizes
from the page's own `<script>` tags without the `nomodule` polyfills). Re-measure
when you add 3D or dependencies, and update this table.

## Practices

- three.js and the scene are a separate chunk, loaded after the page has painted
  and is usable; the posters stand in. The scene is built in short steps and its
  shaders are compiled before the first frame, so scrolling isn't held up.
- Thock and the laptop are built in code at load (no model files to download).
- What stands still on the landing is moved by the browser's own scrolling, not by
  redrawing (see `docs/scroll-and-3d.md`).
- Arrivals after the walkthrough are CSS view timelines, which run off the main thread.
- Rendering pauses when the story is out of view (IntersectionObserver).
- The film costs nothing until a visitor gets near it, and it pauses off screen.
- The HTML laptop screen is real DOM, so text is crisp without big textures.
- Posters are rendered at the size they're shown, as WebP.
- No runtime data fetching; the page is prerendered static HTML.

## Before adding weight

- New dependency: is it needed on the client? Prefer a few lines of code.
- New video: H.264 MP4 without sound, level 3.1, a key frame every second, faststart (see the
  `ffmpeg` line in `scripts/film.mjs`); `preload="none"` and a WebP poster.
- New images: WebP or AVIF at display size; use `next/image` for content images
  (posters are the exception: see `eslint.config.mjs`).
- New 3D: reuse geometries and materials; no shadow maps (the keyboard page has the only one, and drops it on slow
  devices); keep it in the one canvas.
