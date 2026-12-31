# 0006 · A demo film with Thock in the Video section

**Context.** Adrian asked for video editing and video generation on the site: a card on
the landing screen, and mentions where they fit (31 December 2026). He gave no clips, no
tools and no clients, and the CV doesn't mention video. A card has to lead somewhere, and
a section that only claims a skill is weak. Showing something as his work that isn't would
be worse.

**Decision.** A section of its own after Selected work, with a small editing desk: a
nine-second film with Thock as the actor and its timeline under it, where one lime clip
stands for a generated shot among footage. The film is rendered from this repository
(`src/film.ts`, `npm run film`), says "demo" in its caption and in the footer, and is
listed in the backlog as something to replace.

Considered and left out: a fifth chapter in the walkthrough (no such video was made for
that project, and the walkthrough is long already); an empty "clips coming soon" grid;
film clips from Adrian's video accounts without him choosing them.

**Consequences.**
- The section shows how editing and generation fit together, in the site's own voice,
  without a claim anyone could catch out.
- 767 KB more, but only for visitors who get near the section.
- One more generated asset, and `ffmpeg` is needed to render it again.

**Revisit when** Adrian has two or three clips to show: `docs/content.md` says how to swap
them in, and then `src/film.ts` can go.
