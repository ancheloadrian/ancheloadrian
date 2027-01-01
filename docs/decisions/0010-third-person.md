# 0010 · The site speaks about Adrian, puts the software first and never mentions AI

**Context.** Three things Adrian said on 1 January 2027. "HI, I'M / ADRIAN!" looks odd, because it is Thock who
stands there, so no first person anywhere; the third person is good. The site should say that he can do the
visuals, and never mention AI. And he mainly works as a software engineer, with 3D, video and images as his second
priority.

**Decision.**
- The headline is **MEET / ADRIAN!**: Thock introduces him. Everything else speaks about "Adrian" and "he", the
  buttons included, so "Let's talk" became "Say hello" and "Let's build something." became "Work with Adrian."
- Nothing on the site mentions AI, for the visuals or for the code. That includes what the CV says about AI coding
  tools, which the case study, the skills and the keyboard page used to repeat.
- The landing's cards start with the software, and the fan opens with Design, Frontend and Backend in view.
- `npm run copy` checks the first two, so that neither comes back by accident.

Considered and left out:
- **"THIS IS / ADRIAN!"** and **"HERE'S / ADRIAN!"**. Wider than the space beside Thock, and under his feet they
  still say that he is Adrian.
- **Letting Thock speak for himself** ("I'm Thock, and this is Adrian"). It explains the joke, needs a third line,
  and the first person would be back.
- **Keeping the AI tools in Practice and on the Herth+Buss project**, because the CV has them. "Never" was the
  word, and a list that leaves something out is easier to put right than a page that says it.
- **"Generation" for video and images**, his own word. Most people read AI into it; "creation" says the same.

**Consequences.** The third person is a little more formal than the first, and his name comes up more often. The
site now says less than the CV in one place, and the PDF that people download from it still has that line
(`docs/backlog.md`).

**Revisit if** Adrian wants the AI tools back for recruiters who look for them: they go into `skills` and the
Herth+Buss case study in `content.ts`, and into `cv.ts`, and the rule comes out of `scripts/copy-check.mjs`.
