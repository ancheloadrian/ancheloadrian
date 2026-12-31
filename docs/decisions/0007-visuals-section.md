# 0007 · One Visuals section for video, images and 3D, shown with demos

**Context.** Adrian told us he also generates, edits and enhances images, makes 3D models (all with
AI), and builds 3D websites (31 December 2026). The site had a Video section and a Video card. He
gave no pictures, models, tools or clients, and none of it is on the CV. The page was already long,
and he had just called the Video section too empty.

**Decision.** The Video section becomes **Visuals**, with a block each for Video, Images and 3D and a
landing card for each. Video keeps its editing desk. Images and 3D each get two pictures of Thock
under a handle to drag, a poor snapshot against the finished picture and his mesh against the
finished model, rendered from the site's own scene code like the film. For 3D websites the example is
this page. Captions call the demos demos.

**Consequences.** Three new skills fit in one section, and one component (`Compare`) serves both
pairs, for about 140 KB of pictures that load only near the section. No dependency, no second
WebGL canvas: a model to spin would have been closer to the real thing, but the page keeps to one
canvas for phones' sake (see `docs/performance.md`). The section's name says less than "Video" did,
so the cards on the landing carry the plain words. "Visuals" isn't in the nav, because a sixth link
doesn't fit a phone.

**Revisit if** Adrian has work of his own to show (swap it in, see `docs/content.md`), or if visitors
don't find the section from the cards.
