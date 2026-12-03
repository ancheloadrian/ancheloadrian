# Anchelo Adrian · Portfolio

An editorial one-page portfolio built with Next.js, Tailwind CSS and React
Three Fiber. Visitors meet a 3D portrait under a large serif headline; as they
scroll, the same avatar turns to a laptop and the page follows one real
feature (the Royal Crown Bearings enquiry list) through design, frontend,
backend and delivery, then releases into the work gallery.

## Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (all pages are static)
npm run lint
```

Add `?scene=static` or `?scene=live` to the URL to force a layout while
testing. Without it, the 3D layout is used only when the visitor allows motion
and the browser supports WebGL; everyone else gets the static layout (a
composed portrait and flat previews of each chapter's screen).

## Where things live

| What | File |
| --- | --- |
| Name, contact details, about copy, experience, skills, projects, case studies | `app/_lib/content.ts` |
| The four chapters, their copy, code excerpt and screen steps | `app/_lib/chapters.ts` |
| Avatar file, orientation, neck bend, rig names, poster | `app/_lib/scene-config.ts` |
| Colours and type | `app/globals.css` (tokens at the top) |
| The laptop screens (recreated product UI) | `app/_screens/` |
| Scroll timeline, camera, avatar and laptop | `app/_scene/` |
| Sections | `app/_components/` |
| Case study pages | `app/work/[slug]/page.tsx` |

## Replacing things

**The avatar.** Put a GLB in `public/models/` and point `avatar.url` at it in
`app/_lib/scene-config.ts`. Set `rotationY` so it faces +Z, and adjust
`frame` (the chest-to-hair box the portrait shows). A rigged model is driven
through its `Head`/`Neck` bones and, if present, ARKit eye morph targets
(`eyeLookDown…`), so its eyes lead the turn. A single static mesh (like the
current scan) is turned with a neck bend in the vertex shader; tune
`neck.pivot` and the `blendFrom`/`blendTo` band if the collar twists. Then
regenerate the poster so the static portrait matches:

```bash
npm run build && npm run start
npm i --no-save playwright sharp
npm run posters                          # writes public/images/portrait.webp
```

**A project.** Edit its entry in `projects` in `content.ts`. To show a real
screenshot instead of the schematic, add `image: "/images/your-shot.webp"` to
its `preview`. Case studies for projects without a live link are in
`caseStudies`.

**The walkthrough feature.** The chapter copy is in `chapters.ts`; the screen
states are in `app/_screens/screen.tsx`. The scroll animation only reads the
number of chapters and steps, so it does not change.

**The headline font.** Headlines use Bodoni Moda (variable weight and optical
size), body text uses Outfit and code uses JetBrains Mono, all self-hosted
from `app/_fonts` under the SIL Open Font License. To use a licensed face,
drop its WOFF2 into `app/_fonts`, point the `bodoni` loader in
`app/layout.tsx` at it, and re-measure `--hero-measure` and `--line2-em` in
`globals.css` (the width of each headline line in em).

## Notes

- The laptop screens are recreations of the Royal Crown Bearings interface
  from its source code, labelled "Demo"; names, ids and messages on them are
  sample data. Code excerpts are copied from that repository.
- Herth+Buss, Vouch Sales and Brainsafe previews are labelled schematics drawn
  from the CV, because those are client projects without public screenshots.
- `/poster` renders only the portrait for the poster script. It is not linked
  and is marked `noindex`.
