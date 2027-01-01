import { tokens } from "../generated/tokens";

/* The seven coloured keys and the part of the CV under each. The letter is the key on the board; the
   order is the order of the dock, the tabs and the Back and On buttons at the foot of a section. */

export type SectionId = "about" | "experience" | "projects" | "skills" | "education" | "resume" | "contact";

export type Section = {
  id: SectionId;
  /** The letter on the keycap, and where that key is (KeyboardEvent.code). */
  key: string;
  code: string;
  name: string;
  /** The small word printed under the letter. */
  cap: string;
  color: string;
};

const c = tokens.color.keyboard;

export const sections: ReadonlyArray<Section> = [
  { id: "about", key: "A", code: "KeyA", name: "About", cap: "ABOUT", color: c.about },
  { id: "experience", key: "E", code: "KeyE", name: "Experience", cap: "EXPERIENCE", color: c.experience },
  { id: "projects", key: "P", code: "KeyP", name: "Projects", cap: "PROJECTS", color: c.projects },
  { id: "skills", key: "S", code: "KeyS", name: "Skills", cap: "SKILLS", color: c.skills },
  { id: "education", key: "H", code: "KeyH", name: "Education history", cap: "HISTORY", color: c.education },
  { id: "resume", key: "R", code: "KeyR", name: "Resume", cap: "RESUME", color: c.resume },
  { id: "contact", key: "K", code: "KeyK", name: "Contact", cap: "CONTACT", color: c.contact },
];

export const sectionOf = (id: SectionId): Section => sections.find((s) => s.id === id) ?? sections[0];

/** The section an address points at (/keyboard#projects), or null. */
export const sectionInHash = (hash: string): SectionId | null => sections.find((s) => `#${s.id}` === hash)?.id ?? null;
