# Development

## Setup

```bash
npm install
npx playwright install chromium   # once, for the posters / frames scripts
npm run dev                        # http://localhost:3000
```

Node 20.9 or newer. The fonts are in the repo, so nothing needs the network
after `npm install`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server (Turbopack). Also exposes the dev-only pages (`/dev/posters`, `/dev/thock`, `/dev/props`, `/dev/brand`, `/dev/film`) and the Next.js MCP endpoint at `/_next/mcp`. |
| `npm run build` / `npm start` | Production build (static `/`) and server. |
| `npm run check` | Tokens in sync + `next typegen && tsc --noEmit` + ESLint. Run before finishing any change. |
| `npm run tokens` | Regenerate `src/app/tokens.css` and `src/generated/tokens.ts` from `design/tokens.json`. |
| `npm run posters` | With `npm run dev` running: re-render the poster stills into `public/posters/` and the screen quad into `src/generated/`. |
| `npm run film` | With `npm run dev` running and `ffmpeg` installed: render the demo film, its poster and the timeline's frames into `public/video/` (about two minutes). |
| `npm run brand` | With `npm run dev` running: remake the share card and the icons in `src/app/` from the posters and the landing's words. |
| `npm run copy` | With a server running: read every word on the home page, the case studies' pages and the keyboard page with its seven sections (text, alt texts, labels, the head) and list what breaks the rules in `content.md` (punctuation, a first person, a mention of AI), then check each page's title, description, headings, canonical link, share image and structured data, robots and the sitemap. `npm run copy -- --all` prints every string, to proofread. |
| `npm run design:frames [words…]` | With a server running: recapture reference frames in `design/frames/` (all, or names containing the words, e.g. `landing phone-05`). The keyboard page's need `npm run dev`, because the game is stepped by hand for them. |
| `npm run design:thock`, `npm run design:props` | With `npm run dev` running: re-render `design/characters/thock-sheet.png`, `design/3d/props-sheet.png`. |

The scripts find the server from `BASE_URL`, else the dev server's
`.next/dev/lock`, else `http://localhost:3000`. Set `CHROME_PATH` to use an
installed Chrome instead of Playwright's Chromium. They render WebGL in
software (SwiftShader) so results match across machines. That is slow on a busy or small
computer (a frame can time out); `GPU=1` in front of the command draws on the graphics card
instead, many times faster and all but identical.

## Dev-only pages

`next.config.ts` adds the `dev.tsx` page extension only under `next dev`, so
`src/app/dev/**/page.dev.tsx` are routes in development and don't exist in a
production build. Use the same pattern for any other internal tool page.

The keyboard page has a development hook instead, `window.__keyboard`, to stop the game and step it by hand
(`keyboard.md`).

## Next.js 16.5 notes

- Read the bundled docs before using a Next API: `node_modules/next/dist/docs/`
  (search `node_modules/next/dist/docs/llms.txt`). `AGENTS.md` says the same and
  is kept up to date by `next dev`; commit its changes with your work.
- `LayoutProps<"/">` and route types are generated: `next typegen` (part of
  `npm run typecheck`).
- Tailwind 4 runs through `@tailwindcss/turbopack` (configured in `next.config.ts`);
  there is no `postcss.config`.
- Cache Components is on. The page has no data access, so nothing needs
  `"use cache"` or `<Suspense>`; if you add data fetching, read
  `docs/app/getting-started/caching.md` in the bundled docs first.
- The Next.js MCP server (`next-devtools` in `.mcp.json`) lets Claude Code read
  errors, routes and compile issues from the running dev server.

## Environment

| Variable | Where | What |
| --- | --- | --- |
| `BASE_URL`, `CHROME_PATH`, `GPU` | the scripts | which server and which browser to use, and whether to draw on the graphics card |

## Updating the CV

Replace `public/cv.pdf` (keep the name). The download name is
`contact.cvDownloadName` in `src/content.ts`. If the CV's facts changed, update
`src/content.ts` too (see `content.md`), and `src/keyboard/cv.ts` for the keyboard page (see `keyboard.md`).

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| A script says no server answered | Start `npm run dev` (posters, brand and the sheets need dev; frames work with dev or start), or set `BASE_URL`. |
| Playwright can't find a browser, or its download crawls | `npx playwright install chromium`, or use the Chrome you have: `CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"` on a Mac. |
| 3D blank in a headless run | The scripts pass SwiftShader flags; for your own Playwright runs add `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. |
| `tsc` can't find `LayoutProps` | Run `npm run typecheck` (it runs `next typegen` first). |
| Every page is a 500 after changing an icon | Next reads `favicon.ico` at compile time and wants entries with an alpha channel; run `npm run brand`. |
| A `translate`, `rotate` or `scale` in the CSS does nothing | The same rule sets `transform`; the CSS compiler drops the first one. Use one or the other. |
| `npm run film`: ffmpeg didn't start | Install it (Windows: `winget install ffmpeg`, macOS: `brew install ffmpeg`, Linux: your package manager) and open a new terminal. |
| The film doesn't move in Playwright's Chromium | It has no H.264; the poster stays, which is what the frames show. Use Chrome (`CHROME_PATH`) to see it play. |
| A new page answers 404 under `npm run dev` but works in the build | The dev server missed the new folder: stop it and start it again. |
| Port in use | `next dev` prints the running server; reuse it, or stop it with the PID in `.next/dev/lock`. |
| Colours differ from the design | Did someone edit `tokens.css` by hand? Run `npm run tokens`. |
