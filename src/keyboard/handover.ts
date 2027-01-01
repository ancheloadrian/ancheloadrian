/* Between the two pages. On the main page a fifth hit knocks Thock off, he falls out of the bottom of the
   screen, and the visitor follows him to /keyboard, where he comes in at the top. */

/** The hit that knocks him off. */
export const LAST_HIT = 5;

/** What the main page does about it (src/ui/way-down.tsx). */
export type WayDown = {
  /** Thock has been hit. Returns how many times that makes. Call it from the click itself. */
  hit: () => number;
  /** He is out of the picture: follow him. */
  follow: () => void;
};

/** The note he leaves for the keyboard page: he is on his way. Without it nobody gets to see him fall in. It
    lives in memory, so it only works while the browser stays in the same document, which is how the main
    page leads here. */
export const handover = { falling: false };

/** The 3D world of the keyboard page, in a chunk of its own. The main page asks for it at the first hit,
    so that it has arrived by the fifth. */
export const loadWorld = () => import("./world/world");
