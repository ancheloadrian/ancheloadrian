# 04 · Sections after the walkthrough

Frames: [work](../frames/desktop-08-work.png) · [about](../frames/desktop-09-about.png) ·
[experience](../frames/desktop-10-experience.png) · [contact](../frames/desktop-11-contact.png) ·
[case study](../frames/desktop-12-case-study.png) · [section bar](../frames/phone-13-section-bar.png) ·
[visuals](../frames/desktop-14-visuals.png) · [images and 3D](../frames/desktop-15-images-3d.png) · phone 08–16
Code: `src/ui/sections.tsx`, `src/ui/visuals.tsx`, `src/ui/video.tsx`, `src/ui/compare.tsx`, `src/ui/diagrams.tsx`, `src/ui/section-bar.tsx`, `src/ui/case-study.tsx`, `src/ui/footer.tsx`, `src/content.ts`

Big titles are `.display` (Host Grotesk 800, uppercase, tracking −0.052em, line-height 0.88)
at clamp(56px, 11vw, 190px). `BandHead` (`src/ui/shared.tsx`) sets a title and, under it, one
muted 17 px line of introduction. The line is a paragraph, not part of the heading.

## The rhythm

Three distances, all tokens (`design/tokens.json` → `layout`), do the whole page after the
walkthrough. Sides are `--gut`, the widest a section gets is 1720 px.

| Token | Value | 390 px | 1440 px | Where |
| --- | --- | --- | --- | --- |
| `--space-section` | clamp(40px, 4.6vw, 84px) | 40 | 66 | above and below **every** section, so two neighbours are always twice this apart |
| `--space-title` | clamp(24px, 3vw, 48px) | 24 | 43 | from a title (or its line) to what it introduces |
| `--space-row` | clamp(24px, 3.4vw, 52px) | 24 | 49 | above and below each row, either side of its 1.5 px ink rule |

A section's **first and last rows add nothing of their own**. Until 1.3.0 they did, and the gaps
stacked up: 279 px of blank before and after Video, 246 before Contact, but 94 before Experience.
If a gap looks wrong, look for a padding that isn't one of these three.

## Selected work (`#work`)

- Title "Selected work" with its line (`workIntro`): "The first is a live site you can visit.
  The other three are client projects from Adrian's CV, shown as simplified diagrams."
- One row per project, separated by a 1.5 px ink rule (none above the first): frame left
  (1.25fr), text right (1fr); every other row mirrors, and the frame keeps the wider column.
- **Frame** (a `figure`): mist, radius 30, padding clamp(14px, 2.2vw, 30px). Inside:
  the laptop's finished screen (Royal Crown Bearings: the live product page, one
  part on the list), a real screenshot if the project has one, or a diagram
  (client projects). Under it a 13 px caption (#55554f) says what it is:
  "Recreated from the project's source, with sample data", "Simplified from the CV. The
  boxes are areas of work, not the real module names".
- **Text**: meta (14 px muted: "Catalogue and enquiry site · 2026"; the years never break apart), title
  clamp(34px, 3.6vw, 58px), then The brief / What Adrian did / The outcome
  (`projectLabels`) as a definition list (13 px muted labels, 16.5 px text),
  keyword chips, and links ("Visit the live site", "Replay the walkthrough",
  "Read the case study"; the first is lime).

### Diagrams

Drawn from data (`preview.diagram` in `content.ts`), so a new project needs no
drawing. Three bands, top to bottom:

1. **What uses it**: boxes (mist, radius 14), or a sequence of steps joined by arrows;
2. **The core**: an ink block (radius 18) with a paper tag ("Azure App Service"), a
   20 px title and its parts (#3b3b38, radius 10);
3. **What it talks to**: boxes again.

A 2 px ink wire (24 px long) joins each box to the core. **One** box can be `hot`
(lime): the piece the project's text talks about most (SAP ERP, the proposal
builder, the tuned database). Text is real text at reading size (titles 16, notes
13.5 px); it re-flows by the width of the **frame** (container query at 460 px):
smaller gaps, a row of three shows its titles only, and the steps wrap to
"first on top, the other two below".

## Visuals (`#visuals`)

What Adrian makes besides software: **Video** (`#video`), **Images** (`#images`) and **3D**
(`#3d`). It is his second priority, so it stands after the walkthrough and the work, and its
introduction starts from the software: "The person who builds your app can also make the video, images
and 3D that explain it." Each block is where its card on the landing leads, so each has something to
try, the same shape of text as a project (title, labelled lines, a lime button) and its own way on.
The lines say what he can do, never with what (`docs/content.md`).

1. **Video** has the first row: the editing desk in a frame on the left (1.12fr). On the right the
   section's introduction (`.statement`, About's large type) and Video's own text are **one block**,
   `--space-title` apart and level with the frame's middle, like the text of a project. Don't pull
   them apart to fill the column: Adrian saw the hole between them at once.
2. **Images** and **3D** share the second row, under a rule: a frame with two pictures to
   compare, then the text. Their frames are equally tall and their titles level whatever the
   captions do (`subgrid`).

| Block | Lines | Buttons |
| --- | --- | --- |
| Video | Editing, Creation | Ask about a video |
| Images | Creation, Editing, Enhancement | Ask about an image |
| 3D | Models, Websites ("You're on one now.") | Ask about 3D, See Thock jump again (`#top`) |

### Two pictures to compare

`Compare` (`src/ui/compare.tsx`): two pictures of the same thing, one over the other, cut at `--x`
(50% to start). 16:10, 4:3 on phones, radius 14, the frame's soft shadow.

- A 2 px paper line with an ink edge, and a 44 px **lime** handle with two arrows, 14 px from the
  bottom so it stays clear of the subject.
- A tag in each top corner (ink, 13 px / 700): Before and After, Mesh and Finished. The right one
  is lime, as on the film's timeline. A tag goes when its side is slid away.
- Drag anywhere on it, tap, or use the arrow keys (5% a step, Home, End).

Both pairs are stills from the site's own 3D (`src/posters.ts`, `npm run posters`) and star Thock:

| Pair | Left | Right |
| --- | --- | --- |
| Images | a dim, soft, grainy snapshot of a hop in a grey room | the same hop, sharp, over a cloud in a lime sky |
| 3D | his mesh: ink lines on the dotted canvas of the Design chapter's tool | the finished model on paper, with his shadow |

They are **demos**, like the film, and say so. Swap them for Adrian's own when he has some
(`docs/content.md`).

### The editing desk

Graphite, radius 14. Top to bottom:

1. **The film**, 16:9. A 1280 × 720 poster until it plays.
2. **A bar**: a round 44 px play/pause button (paper, ink icon), the time ("6 of 9
   seconds", 14 px, tabular figures) and "Drag the playhead" (13 px #b9b9b2; left out under
   350 px wide).
3. **A ruler** (11 px labels, "0 s", "3 s", "6 s", and a tick every half second).
4. **Two tracks**: shots (56 px, 46 on phones; each clip repeats a frame of its shot, without the
   title, and carries a tag, "Footage" or "Created") and titles (26 px, #3b3b38; one that doesn't
   fit ends in "…"). Everything is
   placed in seconds (`--s`, `--d`, `--t`, `--len`), 3 px between clips.
5. **The playhead**: a 2 px paper line with an ink edge and a home-plate handle.

The created clip is **lime** because its shot is: that is the one thing to notice, and
how the two skills fit in one picture. The caption says what it is: "A demo cut starring
Thock. The lime clip stands for a shot that was never filmed."

### The demo film

Nine seconds, no sound, four shots, in the page's own look: flat backgrounds, two lines
of display type that rise from behind an edge, Thock and the props in 3D in front of the
letters. Code `src/film.ts`; words and cut points `video.film` in `content.ts`.

| Shot | From | Background | Title | What happens |
| --- | --- | --- | --- | --- |
| product | 0.0 s | paper, rings | You have a product. | a product card drops onto Thock's helmet; he balances it, pleased |
| crowd | 2.2 s | graphite | Nobody gets it yet. | three Thocks look up at the words, at each other, at you, none the wiser |
| plane | 4.2 s | **lime** | Add a shot you can't film. | he rides a paper plane over the letters, past clouds, through a full roll |
| cheer | 6.9 s | paper, rings | Now they do. | the same three hop and cheer under confetti |

It is a **stand-in** until Adrian has clips of his own to show; how to swap it is in
`docs/content.md`. It never claims to be his client work.

## About (`#about`)

- Two columns (1.3fr / 1fr) that end about level. **Left**: four large paragraphs,
  clamp(22px, 2.3vw, 36px) / 600 / line-height 1.24, each with **one** phrase under a lime
  highlighter (`mark`: radius 0.22em, wraps with the line, painted behind the letters).
- **Right**, first two cards side by side (`.fact`: mist, radius 26). **Education**: BSc in
  Computer Science, First Class Honours, University of Westminster, 2020 to 2023. **Based in**:
  Colombo, Sri Lanka, with the time there right now ("9.41 am now, 5.5 hours ahead of UTC"), so a
  recruiter abroad knows when to call.
- Under the cards the **skills**, one row per group (Backend, Data & cloud, Identity &
  integration, Frontend, Practice, Visuals): a 15 px / 700 label in a 118 px column, then its chips
  (13 px / 600 on #ebebe7, radius 99). A chip never wraps: split a long one.
- At ≤ 1240 px wide the right column is too narrow for that. The four paragraphs run in **two
  text columns** across the page, the two cards sit side by side under them, and the skills get a
  row of their own, three groups across. No column is left half empty.

## Experience (`#experience`)

A list of roles, each a three-column row (when · title + organisation · what he
did) under a 1.5 px ink rule: "2025 to present, Senior Software Engineer";
"2023 to 2025, Software Engineer"; "2021 to 2022, Internship". Titles
clamp(22px, 2.2vw, 32px) / 700. What he did: one sentence (18 px / 600), then two or
three short points from the CV (16 px, #45453f, 6 px ink dots), in the third person: "Guides
development" today, "Supported production releases" before.

## Contact (`#contact`)

- Title "Work with / Adrian." at clamp(min(54px, 16.2vw), 12.4vw, 214px), two lines at every size,
  with "Software first, with the visuals to match." (17 px / 600, muted) under it.
- Four cards (radius 24, min height 150, padding 20): **Email** (lime card, solid
  ink "Send an email" button + Copy), **Phone** (Call + Copy), **LinkedIn** (Open
  profile ↗), **CV** ("Two pages, PDF", primary lime "Download CV" button).
- Four across only while the email address fits on one line (above 1240 px); under that a 2 × 2 grid.
- Contact details are exactly as on the CV (see `docs/content.md`).

## Footer

Graphite band: logo, the nav links, and a 13 px note on the right: "© Adrian Anchelo. Thock and the
laptop are illustrations. The laptop screen, the film and the pictures of Thock are demos." At
≤ 1240 px wide the note has a line of its own, on the left edge. Under a case study's own page it
says only whose site it is, its links lead to the home page, and it keeps to the page's 1180 px.

## Case studies (`/work/<slug>`)

Herth+Buss, Vouch Sales and Brainsafe have one each, linked from their work rows. Each has an
address of its own and shows in **two ways, with the same content**:

- **Over the page**, when it is opened from the page: a full-screen paper overlay (fixed, scrolls on
  its own) that rises in. The page underneath doesn't move. "Back to work", Escape and the browser's
  Back all return to **the spot the reader left**, not to the top of the list. The tab's title and the
  address follow.
- **A page by itself**, when it is reached any other way: a search result, a shared link, a new tab,
  a reload. The same, in the flow of a page, with the footer under it.

At most 1180 px wide. A top row that stays in view (logo, "Back to work"), role line, title
clamp(48px, 9vw, 130px), lead paragraph, the diagram, "What Adrian did" as a list with lime dot
bullets, the CV's keywords, and an end row: "Back to work" and "On to Vouch Sales →". Sub-headings
clamp(21px, 2vw, 28px) / 700. Everything but the running text shares both edges.

## Section bar

The nav pills again, for the long read after the walkthrough: a small ink bar
(radius 999, 5 px padding, links 38 px / 14.5 px) centred 10 px from the top, on
phones the width of the screen less 8 px each side. The current section is lime
(Visuals lights up Work, the section it follows: a sixth link wouldn't fit a phone).
It slides in when the reader scrolls **up** by 28 px and out when they scroll down
by 8 px. It never shows on the landing screen (the full nav is there) or during
the walkthrough (which has its own controls).

## Share card and icons

The 1200 × 630 card for shared links is the landing in small: tagline, the
headline with Thock standing on it, the cursor and the clapperboard, "C#, .NET, SQL Server, Azure ·
Colombo, Sri Lanka". The icon is Thock's face on lime. Both come from the
dev-only page `/dev/brand` through `npm run brand`.

## Phone and tablet

- ≤ 1240 px (laptops and tablets on their side): About in two text columns with its cards and
  skills under it, contact cards in a 2 × 2 grid, the footer's note on its own line.
- ≤ 900 px: project rows and the film's row stack (frames on top; in Visuals the introduction
  comes before the film), About's text in one column, skills in two, experience rows stack.
- ≤ 760 px: Images and 3D stack too, with a rule between them. Wider tablets keep them side by side.
- ≤ 560 px: skills, About's cards and contact cards in one column, frame radius 22, the pictures
  to compare 4:3.
