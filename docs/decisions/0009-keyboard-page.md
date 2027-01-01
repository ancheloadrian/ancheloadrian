# 0009 · The keyboard portfolio becomes a page here, and Thock falls to it

**Context.** Adrian had built an isometric keyboard as a portfolio of its own, where Thock walks over the keys
and the CV is under them. The request for 1.4.0 was to put it in this site as a page of its own and, when a
visitor hits Thock five times, to let him fall and land on that keyboard, with which the visitor then finds the
way through the CV.

**Decision.** A static page at `/keyboard`, rebuilt from the artifact in TypeScript and React. It keeps its own
look and its own two typefaces, and shares everything that is a fact or a character: the CV data, the tokens, the
three.js version, and Thock himself. The main page leads there by a soft navigation behind a blue curtain. The five
hits are a secret: nothing on the page mentions them, but the page is in the sitemap, and the Tab key finds a
link to it.

Considered and left out:
- **The artifact in an `<iframe>`**, or its HTML file as it is in `public/`. Quickest, but it loads a second
  three.js from elsewhere, flashes on the way in, can't know that Thock is falling, doesn't make a sound until
  the next click, and its CV would drift apart from the site's.
- **The keyboard over the main page**, like a case study. The two 3D scenes would have to run side by side, and
  it is too large a thing to be a layer.
- **Dressing it like the main page** (paper, ink, lime). Its colours say which section a key opens, and a place
  that looks different is half the fun of falling into it.
- **A full page load** instead of a soft navigation: a white flash in the middle of the fall, and the landing
  would be silent.
- **A visible button for the game** on the main page. It would compete with Contact and the CV for the same
  attention. The five hits are what was asked for.

**Consequences.** Visitors who never hit Thock hardly pay for it: the page is fetched at the first hit, and the main
page grew by 4 KB of script and its 3D by 7. There are now two places with the CV's facts, the short version in `content.ts` and the
full one in `cv.ts`, and both change with the CV (`docs/keyboard.md`). Two typefaces and fifteen pictures are loaded
on this page only. Next.js keeps the main page in memory behind it, so every 3D scene has to clean up after itself.

**Revisit if** people don't find it and Adrian wants them to: then give it a place in the navigation or in Contact.
