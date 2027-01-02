# Design

The design of the site lives here, next to the code it describes. There is no
Figma file: the design is written down as tokens, specs and reference frames,
and the frames are captured from the running site, so they show exactly what
ships.

| Folder / file | What it is | Kept in sync by |
| --- | --- | --- |
| [tokens.json](tokens.json) | Colours, fonts, tracking, easing, layout constants. **Source of truth**: the code reads the generated copies. | `npm run tokens` writes `src/app/tokens.css` and `src/generated/tokens.ts` |
| [specs/](specs/) | How each part of the site is composed and behaves, with the real numbers. | Edited by hand in the same change as the code |
| [frames/](frames/) | Reference screenshots of every state on a desktop (1440 × 900) and a phone with its browser bars showing (390 × 664), the key states of the other layouts, and the no-WebGL and reduced-motion variants. | `npm run design:frames` |
| [characters/](characters/) | Thock: character bible, model sheet rendered from the code, his portrait still for reference. | `npm run design:thock` (sheet) |
| [3d/](3d/) | Camera, light, the MacBook, props and how the 3D is placed on the page; the props sheet rendered from the code. | Edited by hand; `npm run design:props` (sheet) |

## The rule

**Every frontend change updates this folder in the same session.** A frontend
change is anything a visitor could see or feel: layout, colour, type, copy that
changes a layout, a component, motion, the 3D scene, Thock, the laptop screens,
responsive behaviour. See [CLAUDE.md](../CLAUDE.md) and the
`design-sync` skill (`.claude/skills/design-sync/SKILL.md`) for the steps:

1. A value changed (colour, tracking, easing, breakpoint) → change it in
   `tokens.json`, run `npm run tokens`. Never edit the generated files.
2. A composition or behaviour changed → update the matching spec in `specs/`
   (or `3d/`, `characters/`), numbers included.
3. Anything visible changed → recapture the affected frames
   (`npm run design:frames <name>`) and, for Thock or the props, their sheet. If
   the landing's art changed, remake the share card and icons (`npm run brand`); if
   Thock or anything else in the demo film changed, render it again (`npm run film`).
4. Say what you updated under **Design files** in the version entry
   (`docs/VERSIONS.md`). If nothing visible changed, write
   `Design files: No visual change — <why>`.

## Specs

1. [Landing](specs/01-landing.md): the lomo-style composition, Thock on the headline
2. [Walkthrough](specs/02-walkthrough.md): the "How Adrian builds a feature" section and its scroll
3. [Laptop screens](specs/03-laptop-screens.md): the 16 states of the Royal Crown Bearings demo
4. [Sections](specs/04-sections.md): the rhythm, Work, Visuals, About, Experience, Contact, footer, case studies
5. [Components](specs/05-components.md): buttons, pills, tabs, chips, cards, logo, focus
6. [Motion](specs/06-motion.md): scroll timeline, Thock's jump and behaviour, UI transitions
7. [Responsive](specs/07-responsive.md): breakpoints and what changes at each
8. [Accessibility](specs/08-accessibility.md): contrast, focus, targets, fallbacks
9. [The keyboard page](specs/09-keyboard.md): the way down, the game, the seven sections

3D: [scene.md](3d/scene.md) · Character: [thock.md](characters/thock.md)

## Frames

Captured by `scripts/design-frames.mjs`; the list of states is at the top of
that file. Add a state there when you add a section or a step.

| State | Desktop | Phone |
| --- | --- | --- |
| Landing | [desktop-01](frames/desktop-01-landing.png) | [phone-01](frames/phone-01-landing.png) |
| Mid-jump | [desktop-02](frames/desktop-02-jump.png) | [phone-02](frames/phone-02-jump.png) |
| Workspace, Thock waves | [desktop-03](frames/desktop-03-workspace-greet.png) | [phone-03](frames/phone-03-workspace-greet.png) |
| Chapter: Design | [desktop-04](frames/desktop-04-chapter-design.png) | [phone-04](frames/phone-04-chapter-design.png) |
| Chapter: Frontend | [desktop-05](frames/desktop-05-chapter-frontend.png) | [phone-05](frames/phone-05-chapter-frontend.png) |
| Chapter: Backend & data | [desktop-06](frames/desktop-06-chapter-backend.png) | [phone-06](frames/phone-06-chapter-backend.png) |
| Chapter: Delivery | [desktop-07](frames/desktop-07-chapter-delivery.png) | [phone-07](frames/phone-07-chapter-delivery.png) |
| Selected work | [desktop-08](frames/desktop-08-work.png) | [phone-08](frames/phone-08-work.png) |
| About | [desktop-09](frames/desktop-09-about.png) | [phone-09](frames/phone-09-about.png) |
| Experience | [desktop-10](frames/desktop-10-experience.png) | [phone-10](frames/phone-10-experience.png) |
| Contact and footer | [desktop-11](frames/desktop-11-contact.png) | [phone-11](frames/phone-11-contact.png) |
| Case study over the page (Herth+Buss) | [desktop-12](frames/desktop-12-case-study.png) | [phone-12](frames/phone-12-case-study.png) |
| Section bar (scrolling up in About) | [desktop-13](frames/desktop-13-section-bar.png) | [phone-13](frames/phone-13-section-bar.png) |
| Visuals (the film stopped where its poster is) | [desktop-14](frames/desktop-14-visuals.png) | [phone-14](frames/phone-14-visuals.png) |
| Visuals: Images and 3D | [desktop-15](frames/desktop-15-images-3d.png) | [phone-15](frames/phone-15-images-3d.png) |
| Case study on its own page (Vouch Sales) | [desktop-16](frames/desktop-16-case-page.png) | [phone-16](frames/phone-16-case-page.png) |
| Thock after the fifth hit | [desktop-17](frames/desktop-17-thock-falls.png) | [phone-17](frames/phone-17-thock-falls.png) |
| Keyboard: he falls in | [desktop-18](frames/desktop-18-keyboard-lands.png) | [phone-18](frames/phone-18-keyboard-lands.png) |
| Keyboard: the title card | [desktop-19](frames/desktop-19-keyboard-title.png) | [phone-19](frames/phone-19-keyboard-title.png) |
| Keyboard: playing | [desktop-20](frames/desktop-20-keyboard-play.png) | [phone-20](frames/phone-20-keyboard-play.png) |
| Keyboard: a key breaks | [desktop-21](frames/desktop-21-keyboard-slam.png) | [phone-21](frames/phone-21-keyboard-slam.png) |
| Keyboard, About | [desktop-22](frames/desktop-22-keyboard-about.png) | [phone-22](frames/phone-22-keyboard-about.png) |
| Keyboard, Experience | [desktop-23](frames/desktop-23-keyboard-experience.png) | [phone-23](frames/phone-23-keyboard-experience.png) |
| Keyboard, Projects | [desktop-24](frames/desktop-24-keyboard-projects.png) | [phone-24](frames/phone-24-keyboard-projects.png) |
| Keyboard, Skills | [desktop-25](frames/desktop-25-keyboard-skills.png) | [phone-25](frames/phone-25-keyboard-skills.png) |
| Keyboard, Education history | [desktop-26](frames/desktop-26-keyboard-education.png) | [phone-26](frames/phone-26-keyboard-education.png) |
| Keyboard, Resume | [desktop-27](frames/desktop-27-keyboard-resume.png) | [phone-27](frames/phone-27-keyboard-resume.png) |
| Keyboard, Contact | [desktop-28](frames/desktop-28-keyboard-contact.png) | [phone-28](frames/phone-28-keyboard-contact.png) |
| Keyboard: all seven opened | [desktop-29](frames/desktop-29-keyboard-finish.png) | [phone-29](frames/phone-29-keyboard-finish.png) |
| Keyboard: night in Colombo | [desktop-30](frames/desktop-30-keyboard-night.png) | [phone-30](frames/phone-30-keyboard-night.png) |
| Short laptop window, 1366 × 657 | [01](frames/laptop-short-01-landing.png), [03](frames/laptop-short-03-workspace-greet.png), [05](frames/laptop-short-05-chapter-frontend.png), [19](frames/laptop-short-19-keyboard-title.png) | – |
| Tablet, upright, 768 × 1024 | – | [01](frames/tablet-01-landing.png), [07](frames/tablet-07-chapter-delivery.png), [20](frames/tablet-20-keyboard-play.png) |
| Short phone, 375 × 553 | – | [01](frames/phone-short-01-landing.png), [06](frames/phone-short-06-chapter-backend.png), [19](frames/phone-short-19-keyboard-title.png) |
| Phone on its side, 844 × 390 | – | [01](frames/phone-landscape-01-landing.png), [04](frames/phone-landscape-04-chapter-design.png), [19](frames/phone-landscape-19-keyboard-title.png), [20](frames/phone-landscape-20-keyboard-play.png) |
| No WebGL: landing, Design, the keyboard's menu | [01](frames/desktop-nowebgl-01-landing.png), [04](frames/desktop-nowebgl-04-chapter-design.png), [19](frames/desktop-nowebgl-19-keyboard-title.png) | – |
| Reduced motion: landing, Frontend | [01](frames/desktop-reduced-01-landing.png), [05](frames/desktop-reduced-05-chapter-frontend.png) | – |

![Landing, desktop](frames/desktop-01-landing.png)

![Landing, phone](frames/phone-01-landing.png)

![Thock model sheet](characters/thock-sheet.png)

![Props sheet](3d/props-sheet.png)

![Visuals, desktop](frames/desktop-14-visuals.png)

![Images and 3D, desktop](frames/desktop-15-images-3d.png)

![The keyboard page, desktop](frames/desktop-20-keyboard-play.png)
