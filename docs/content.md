# Content

All copy and facts live in `src/content.ts`: `profile`, `contact`, `site`
(title, description, address), `navLinks`, `hero`, `experience`, `education`, `skills`,
`visuals`, `video`, `images`, `threeD`, `aboutParagraphs`, `workIntro`, `projects`, `projectLabels`, `caseStudies`,
`feature`, `walkthrough`, `chapters`, `demoNote`. Components only lay them out. (The exceptions are the share
card's description, `src/app/opengraph-image.alt.txt`, and the keyboard page, see
[below](#the-keyboard-page).)

## Three rules for every word

Adrian set them on 1 January 2027. They hold on every page, for everything a visitor, a screen reader or a
search engine can read, buttons and alt texts included. Why, and what it changed:
[decisions/0010](decisions/0010-third-person.md).

1. **Third person.** The site speaks *about* Adrian: "Adrian" the first time in a block, "he" after that. Never
   "I", "my", "we", "our" or "let's". Thock stands beside the words, so a first person would be his.
   Speaking to the visitor is fine ("You're on one now.").
2. **Nothing about AI**, for the visuals or for the code: no "AI", no name of an AI tool, no "prompt", no
   "generated" picture or film. Say what he can do ("Adrian makes new pictures from a brief or a reference
   image.") and nothing about how it is made, so no "hand-made" either. The CV has one line and three
   keywords about AI coding tools (Herth+Buss); they stay off the site.
3. **Software first.** He is a software engineer. Video, images and 3D are his second priority: they come
   after the software on the page, among the landing's cards and in every sentence that names both.

`npm run copy` finds slips against the first two. The third needs a reader.

## Where facts come from

- **The CV (`public/cv.pdf`) is the only source** for roles, dates, employers,
  education, skills and contact details. Don't add a fact that isn't on it (no
  invented metrics, clients, certifications or awards). If Adrian gives a new
  fact in a session, use it and say so in the version entry.
- The copy is rewritten from the CV, in the third person.
- **Name**: Adrian goes by Adrian. Use "Adrian Anchelo" (the CV's order) in full
  and "Adrian" alone in the headline and logo. **One exception, his choice** (31 December 2026): the
  title in browser tabs and search results is "Anchelo Adrian", nothing added, in the order of the
  site's address. The structured data says that both names are the same person.
- **Address**: ancheloadrian.com (`site.url`).
- **Title**: the CV's header line says "Software Engineer" but its summary and
  current role say "Senior Software Engineer"; the site uses Senior.
- **Contact**: email ancheloadrian5@gmail.com, phone "+94 (76) 62 52 770"
  (formatted exactly as on the CV), LinkedIn linkedin.com/in/ancheloadrian,
  Colombo, Sri Lanka. Nothing else (the old site's WhatsApp number is not on the
  CV, so it isn't shown).
- **Links**: the CV has no links besides LinkedIn. The site also links
  royalcrownbearings.lk, which comes from that project.
- **Royal Crown Bearings is not on the CV.** It is Adrian's own project; its facts
  come from its repository and live site. Don't write "from the CV" about it.
- **The visuals are not on the CV either.** Adrian said it himself (31 December 2026): he edits
  video and makes it; he makes, edits and enhances images; he makes 3D models; and he builds 3D
  websites. That is all that is known, so the site says what he can do and names no tools,
  clients, numbers or finished work until he gives them. "Like this one" is the one example the
  site can point to: it is a 3D website, and Thock is a 3D model made for it.

## The walkthrough and the work

- The walkthrough follows a real feature of **Royal Crown Bearings**
  (Astro + Supabase + Cloudflare Pages): a buyer adds 6000-2RS (Ø10 × Ø26 × 8 mm)
  to the enquiry list; the list stays in localStorage; submitting writes
  `enquiries` and `enquiry_items` to Supabase; a Pages Function validates the id
  and sends a push notification.
- The laptop screens are **recreations**, labelled by the demo note under every
  chapter: "The laptop screen is a demo recreated from the project's source.
  Names, IDs and messages on it are sample data." Code excerpts are copied from
  the real project.
- **Open question**: Adrian hasn't confirmed that the client is happy for Royal
  Crown Bearings to be shown. Ask before launch.
- Client projects (Herth+Buss, Vouch Sales, Brainsafe) have no public
  screenshots: they're shown as simplified diagrams with a caption that says so,
  each with a case study at `/work/<slug>`.

## Visuals

Video, images and 3D are the second thing Adrian offers, after the software. They are mentioned
where they help a visitor and nowhere else: the clapperboard on the landing and three cards behind the
software's, their own section after Selected work, the last paragraph in About, the last skills group,
"Software first, with the visuals to match." in Contact, and the end of the page description. The
headline and the job title stay about software, because that is what he mainly does, and what the CV and
most visitors come for.

Everything shown in the section is a **stand-in** with Thock as the actor: the film, the picture
before and after, the model as a mesh and finished. All of it was made for this page, and its
captions say so. It is not Adrian's client work and must never be presented as such. He is happy
with the demos for now (31 December 2026).

When he has work he wants to show, say what each piece is and what he did on it, and ask whether
the client agrees to it being shown. Then:

**A clip**

1. Encode it like the demo (H.264 MP4, no sound or sound off by default; the `ffmpeg`
   line in `scripts/film.mjs` is a good start) with a WebP poster, and put both in
   `public/video/`.
2. One clip: replace `demo.mp4`, `demo-poster.webp` and the small frames, and rewrite
   `video.film` (length, cut points, titles, `made`, `alt`, caption) to match it; the
   timeline draws itself. Several: add them as a row of players under the desk.
3. Remove `src/film.ts`, `/dev/film` and `npm run film` once nothing uses them.

**A picture before and after, or a model** (`images.comparison`, `threeD.comparison`)

1. Two pictures of the same size and framing, 4:3, 1200 × 900 WebP, under about 60 KB each, with
   the subject clear of the top and bottom twelfth. Put them in `public/posters/`.
2. Point `left.image` and `right.image` at them (the name without `.webp`) and rewrite the tags,
   caption and `alt`.
3. Take the pair it replaces out of `src/posters.ts`, or `npm run posters` will write it again.

## The keyboard page

`/keyboard` is the CV itself, so it says what the CV says, in the CV's own sentences. Only the punctuation is
adapted to the rules below ("2023 to 2025", no colons), "MS SQL Server" stays as it is printed, and the line and
keywords about AI tools are left out. The CV's sentences have no "I" in them, so they can stay as they are; the
words around them are in the third person ("Reach Adrian by email").

- `src/keyboard/cv.ts` holds the roles, the degree, the three projects with every line and keyword, and the
  grouping of the keywords for Skills. Names, dates, contact details and keywords that the main page shows too
  come from `content.ts`, so they can't differ.
- `src/keyboard/words.ts` holds everything else: buttons, hints, controls, messages.
- Nothing there goes beyond the CV. Royal Crown Bearings and the visuals, which are not on it, are not on this
  page either.
- Words in square brackets in `words.ts` are drawn as keys: "press [Space]".
- The five hits are a secret. The main page doesn't mention them; only the link for the Tab key leads there.

When the CV changes: `docs/keyboard.md`, Recipes.

## Lengths that keep the layout

| Copy | Keep to | Why |
| --- | --- | --- |
| `hero.tagline` | two lines, up to 25 letters each | they stand between the logo and "MEET", beside Thock's helmet |
| `hero.line1` | four capitals, no wider than "MEET" | Thock's mitt is right behind the last letter |
| `hero.cta` | two short words, about 58 px wide at 15 px | the blob is 112 px wide on small screens |
| `contact.title` | two lines, no wider than "WORK WITH" | it is set as large as the screen allows |
| `walkthrough.title` | about 27 letters | one line on a phone, two in the column beside the laptop |
| `chapters[].summary` | about 130 characters | three lines on a phone |
| `chapters[].detail` | list items one line, the decision three, the code four | the chapters share one cell; the tallest sets its height |
| `chapters[].card`, `video.card`, `images.card`, `threeD.card` | about 40 characters | two lines on the landing card; the chapters' also in the walkthrough's intro |
| `video.film.shots[].title` | two parts of up to 15 letters | they are set in large type in the film |
| `aboutParagraphs` | one `mark` per paragraph | the highlighter picks out one thing |
| `visuals.intro` | about 110 characters | three or four lines of large type beside the film |
| `video.points`, `images.points`, `threeD.points` | two or three, one sentence each | |
| `images.comparison.caption`, `threeD.comparison.caption` | about 90 characters | one line under a picture on a wide screen |
| `skills[].items` | about 25 characters | a chip is one line; split a longer one |
| `experience[].points` | two or three, one or two lines each | |
| `caseStudies[].context` | 110 to 160 characters | it is also the page's description in search results |
| diagram box titles | two words | three boxes share a row on a phone |

## Adding a project

Add an entry to `projects`. For a case study, add one to `caseStudies`, a link to it on the project
(`href: casePath("<slug>"), caseStudy: true`) and its page: copy `src/app/work/brainsafe/page.tsx` to a
folder named after the slug and change the slug in it. The sitemap and the "On to …" buttons follow by
themselves, and `npm run copy` complains if the page is missing. The project's
`preview` is one of:

- `{ type: "diagram", diagram, alt, caption }`: describe what uses the system
  (`above`, or `steps` for a flow), the `core`, and what it talks to (`below`). Mark at
  most one box `hot`. The layout draws itself (`design/specs/04-sections.md`).
- `{ type: "image", src, width, height, alt, caption }`: a real screenshot from `/public`.
- `{ type: "screen", alt, caption }`: the laptop's finished screen (Royal Crown Bearings only).

## Voice

Playful and confident like a toy brand, precise like an engineer, always about Adrian and never as him
(the [three rules](#three-rules-for-every-word)). Short
sentences, plain words, no buzzwords, no exclamation marks except the headline's.
UI labels are verbs or nouns that say what happens ("Download CV", "Skip to work").

## Punctuation

Adrian's rule (31 December 2026), for everything a visitor, a screen reader or a search engine can
read, alt texts and labels included:

- **No colon.** Rewrite the sentence instead: two short ones, or "with", "so", "because", "such as".
  Don't swap in a semicolon.
- **No em dash, no en dash, no double hyphen**, and no spaced hyphen in their place.
- Years read "2023 to 2025", times "9.41 am", film time "6 of 9 seconds". Labels are joined with a
  middle dot ("Ascentic · Herth+Buss").
- A hyphen inside a word is fine (end-to-end, 6000-2RS). Real code on the laptop keeps its syntax and
  sits in `<pre>` or `<code>`.
- British spelling with -ize, as on the CV: catalogue, modelling, optimize.

`npm run copy` (server running) reads the whole page, the case studies, the keyboard page with its seven
sections and the head, and lists anything that breaks these rules or the first two of the three above. The
`copy-seo-editor` subagent fixes the text.

## When you change content

- Copy that changes a layout (a longer title, another project, a new chapter):
  update the matching design spec and recapture the frames (design-sync).
- Facts: check them against the CV; the `content-guardian` subagent can do this.
- Wording and search engines: the `copy-seo-editor` subagent edits the text, the page title and
  description, the alt texts and the structured data, and checks them with `npm run copy`.
- The meta title and description are `site` in `content.ts` (used by
  `src/app/layout.tsx`).
