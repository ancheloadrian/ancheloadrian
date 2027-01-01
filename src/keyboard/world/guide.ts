import type { Session } from "../session";
import type { HintId } from "../words";
import type { Key } from "./board";
import type { Char } from "./char";
import type { Tweens } from "./util";

/* The line at the bottom of the screen: how to walk, then how to jump, then how to slam, one thing at a
   time and only until it has been done once; and a word when something goes wrong for the first time. */

/** Walk, jump, slam, and then there is nothing left to teach. */
const LESSONS: ReadonlyArray<HintId> = ["walk", "jump", "slam"];
const DONE = LESSONS.length;

export function createGuide(session: Session, char: Char, tweens: Tweens, signal: AbortSignal) {
  let lesson = -1;
  let showing: "lesson" | "tip" | "focus" | null = null;
  let walked = 0, home: Key | null = null; // where the first lesson began
  const told = new Set<HintId>();
  const playing = () => session.view.mode === "play";

  function hide() {
    tweens.cancel("hint");
    showing = null;
    session.hint(null);
  }
  function teach() {
    hide();
    if (!playing() || lesson < 0 || lesson >= DONE) return;
    showing = "lesson";
    session.hint(LESSONS[lesson]);
  }
  /** Something for a few seconds, then back to the lesson. */
  function say(hint: HintId, sec: number) {
    hide();
    showing = "tip";
    session.hint(hint);
    tweens.after(sec, teach, "hint");
  }
  const once = (hint: HintId, sec: number) => { if (!told.has(hint)) { told.add(hint); say(hint, sec); } };
  const pass = (next: number) => { lesson = next; say("nice", 0.9); };

  // keys only reach the game while this window has the focus, which a click outside it takes away
  window.addEventListener("blur", () => {
    if (!playing() || session.view.touch || session.view.help) return;
    hide();
    showing = "focus";
    session.hint("focus");
  }, { signal });
  window.addEventListener("focus", () => { if (showing === "focus") teach(); }, { signal });

  return {
    begin() {
      if (lesson >= 0) return;
      lesson = 0; walked = char.stats.walked; home = char.key;
      tweens.after(0.9, teach, "hint");
    },
    /** They know: no lessons (any more). */
    skip() { lesson = DONE; hide(); },
    landed(key: Key | null) {
      if (!key || key === home) return;
      if (lesson === 1) pass(2);
      else if (lesson === 0) { lesson = 2; teach(); }
    },
    fell: () => once("fell", 3.2),
    /** Held at the edge of a key without ever having jumped: say how to cross. */
    teetered() { if (showing !== "lesson" && char.stats.jumps === 0) once("jump", 3.6); },
    slammedOnGround() { if (showing !== "tip") say("ground", 2.4); },
    slammedPlainKey() { if (lesson < DONE) once("plain", 2.6); },
    update() { if (lesson === 0 && char.stats.walked - walked > 1.3) pass(1); },
  };
}
export type Guide = ReturnType<typeof createGuide>;
