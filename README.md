# Adrian Anchelo · Portfolio

A one-page portfolio, with a page for each case study: Thock (an ink-blue creature in an Esc-keycap helmet) stands
on "MEET / ADRIAN!", jumps down to a 3D MacBook as you scroll, and keeps it
company through a walkthrough of one real feature. Then selected work, visuals (video, images
and 3D), about, experience and contact.

And there is a second world: hit Thock five times and he falls, out of the page and onto a giant isometric
keyboard (`/keyboard`), where he walks over the keys and slams through the coloured ones to open the parts of the CV.

![Landing](design/frames/desktop-01-landing.png)

![The keyboard page](design/frames/desktop-20-keyboard-play.png)

## Run it

```bash
git init && git add -A && git commit -m "Start from 1.5.0"   # the Claude Code hooks compare against git
npm install
npx playwright install chromium     # once, for the poster and design-frame scripts
npm run dev                         # http://localhost:3000
```

Node 20.9 or newer. Built with Next.js 16.5, React 19.3, three.js 0.187,
Tailwind 4 and TypeScript; fonts are self-hosted, so builds need no network.

| Command | |
| --- | --- |
| `npm run dev` / `build` / `start` | develop, build (static), serve |
| `npm run check` | tokens in sync, types, lint |
| `npm run tokens` | `design/tokens.json` → CSS and TS |
| `npm run posters` | re-render the 3D poster stills (dev running) |
| `npm run brand` | remake the share card and icons (dev running) |
| `npm run film` | render the demo film in Visuals (dev running, needs ffmpeg) |
| `npm run copy` | check every word on the page: punctuation, third person, nothing about AI, title, headings, alt texts, structured data (server running) |
| `npm run design:frames` | recapture the design reference frames (server running) |
| `npm run design:thock`, `design:props` | re-render the model sheets (dev running) |

## What's where

- `src/`: the site (`app/` routes, `ui/` components, `scene/` three.js, `screens/`
  the laptop's screen, `content.ts` every word on the main page, `keyboard/` the keyboard page).
- `design/`: the design: tokens (source of truth), specs, reference frames,
  Thock's character bible. Start at [design/README.md](design/README.md).
- `docs/`: [version log](docs/VERSIONS.md), architecture, content rules, testing,
  accessibility, performance, deployment, decisions. Start at [docs/README.md](docs/README.md).

## Working with Claude Code

Open the folder in Claude Code; it reads [CLAUDE.md](CLAUDE.md) (which pulls in
Next.js's own `AGENTS.md`). What's set up:

- **House rules** in CLAUDE.md: every session that changes anything adds a
  version entry to `docs/VERSIONS.md` and bumps `package.json`; every frontend
  change is mirrored in `design/` in the same session.
- **Hooks** (`.claude/settings.json`): at session start Claude is reminded of the
  rules and the starting commit is recorded; before it finishes, a check sends it
  back if the version entry, the version bump or the design update is missing.
  They need git (see Run it).
- **Skills** (`.claude/skills/`): `version-log`, `design-sync`, `frontend-change`,
  `thock-and-3d`, `content-edit`, `visual-check`. Claude picks one up when a task
  matches its description; you can also ask for one by name ("use the
  design-sync skill").
- **Subagents** (`.claude/agents/`): `copy-seo-editor` (improves the text and the SEO),
  `content-guardian`, `design-sync-auditor`, `visual-qa`, `three-engineer`, `a11y-perf-reviewer`.
  Ask for one by name, e.g. "have the copy-seo-editor agent go over the About section".
- **MCP** (`.mcp.json`): `next-devtools` connects Claude Code to the running dev
  server (errors, routes, compile issues). Claude Code asks you to approve it the
  first time.

Good first prompts: "Run the visual-qa agent on everything", "Replace the demo film with
my clip (see Visuals in docs/content.md)", "Put my before and after picture in the Images block",
"Go through docs/deployment.md with me and put the site on ancheloadrian.com", "Add a project to Selected work with a
diagram (see docs/content.md)".
