# 0003 · Self-hosted variable fonts through next/font/local

**Context.** The display face is Host Grotesk 800 (the closest free cut to the
lomo headline), with JetBrains Mono for code. The artifact loaded them from the
Google Fonts CSS API. `next/font/google` downloads fonts at build time, which
fails without network access (some CI and sandboxes).

**Decision.** Ship the latin variable woff2 files in `src/app/fonts/` (taken from
the Fontsource packages, OFL licences beside them) and load them with
`next/font/local`, published as `--font-host` and `--font-jetbrains`.

**Consequences.**
- Builds are offline and deterministic; next/font still preloads and adds
  fallback metrics.
- Only the latin subset ships: a few symbols on the laptop keyboard (⌘ ⌥ ⌃ ▲ ▼ ◀ ▶
  → ≤ ✓ π) fall back to system fonts, as they did before.
- Updating a font means replacing the file by hand.
- Canvas text (the ESC legend) must use the generated family name: read
  `--font-host` (`src/scene/fonts.ts`), never the literal "Host Grotesk".

**Revisit if** another script (latin-ext, Cyrillic) is needed: add the subset
files as extra `src` entries.
