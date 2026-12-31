# 0008 · Case studies get pages of their own and still open over the page

**Context.** The case studies opened over the page at `#case-<slug>` and were drawn only then, so their
text wasn't in the HTML and search engines had no address to list. Adrian wanted them to have pages
(31 December 2026), "but it should work as the current setup".

**Decision.** Each case study has the address `/work/<slug>`. A click on the home page puts that
address in the browser's history (`history.pushState`, which Next.js follows) and draws the case study
over the page, exactly as before. Reached any other way, the same address is a static page with the
same content.

Considered and left out:
- **Next's intercepting routes**, its own recipe for this. They don't work in a static export, and
  the host isn't chosen yet.
- **One `[slug]` route** for all of them. With Cache Components it answers addresses that don't exist
  with 200 instead of 404, which counts against a site, and its settings break a static export. A
  five-line file per case study has neither problem.
- **Next's `<Link>`** from a case study's page to the home page. It keeps the page it leaves alive in
  the document, and it isn't needed: a plain link lands on the section at once.

**Consequences.** Three more pages for search engines, each with a title, description, canonical link,
share card and breadcrumb. Opening one from the page is still instant and still returns to the same
spot. A reload while one is open shows its own page instead of the overlay. A new case study needs
one more small file (`docs/content.md`, "Adding a project"), and `npm run copy` notices if it's missing.

**Revisit if** the case studies grow (pictures, more text): then load them only when they are needed.
