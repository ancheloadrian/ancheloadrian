# 0001 · Next.js App Router, the page as one client tree

**Context.** The site started as a claude.ai artifact: React prerendered to HTML
by a custom esbuild script. Adrian wants to develop it locally with Claude Code in
Next.js. The page is one long scroll story where the scroll timeline, the WebGL
stage and the chapter UI share state every frame.

**Decision.** Next.js 16.5 App Router. `src/app/page.tsx` (a server component)
renders `<Site />`, which is a client component (`"use client"` in
`src/ui/site.tsx`); everything below it is client code. Next prerenders it to
static HTML at build time and React hydrates it.

**Consequences.**
- The static HTML is complete (no layout shift waiting for JS), and there's no
  runtime server work. It deploys anywhere.
- Splitting into many server components would buy little: nearly every piece
  reads the scroll state.
- All of the page's JS ships to the client (≈ 305 KB gzip, mostly three.js).

**Revisit if** the site grows pages with real content (a blog, case-study pages
with their own routes): those should be server components with their own routes,
with the scroll story staying a client island.
