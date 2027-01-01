import { sections, sectionInHash, type SectionId } from "./sections";
import { sound } from "./sound";
import { KEYBOARD_PATH, type HintId } from "./words";
import type { World } from "./world/world";

/* What the visitor is doing on the keyboard page, and everything the interface shows about it. React
   draws `view` and calls the functions; the 3D world, which loads later, attaches itself and plays the
   scenes. Without it (still loading, or no WebGL) every section opens all the same, only without the show. */

export type Mode = "intro" | "play" | "breaking" | "section" | "closing";

export type Panel = {
  id: SectionId;
  /** The id of an element to start at, such as one project's card. */
  anchor: string | null;
  /** Where on the screen the page grows from (px): the broken key. null: it is simply there. */
  from: { x: number; y: number } | null;
  closing: boolean;
};

export type View = Readonly<{
  mode: Mode;
  /** The 3D: on its way, running, or not available in this browser. */
  scene: "loading" | "live" | "none";
  /** Thock is on his way down from the main page; the words wait until he has landed. */
  falling: boolean;
  panel: Panel | null;
  /** Sections opened so far. */
  opened: ReadonlyArray<SectionId>;
  hint: HintId | null;
  toast: string;
  help: boolean;
  /** The card that marks all seven sections opened. */
  finish: boolean;
  /** Fingers instead of a keyboard; null until the browser has said. */
  touch: boolean | null;
  night: boolean;
  sound: boolean;
  music: boolean;
}>;

const FIRST: View = {
  mode: "intro", scene: "loading", falling: false, panel: null, opened: [], hint: null, toast: "", help: false, finish: false, touch: null, night: false, sound: true, music: false,
};

export function createSession(falling: boolean) {
  let view: View = { ...FIRST, falling };
  const listeners = new Set<() => void>();
  const set = (patch: Partial<View>) => {
    view = { ...view, ...patch };
    listeners.forEach((tell) => tell());
  };
  let world: World | null = null;
  let calm = false; // reduced motion
  let goingBack = false; // a section is being closed through the browser's history
  let toastTimer = 0;

  const mark = (id: SectionId) => (view.opened.includes(id) ? view.opened : [...view.opened, id]);
  /* An open section has an address (/keyboard#about), one step after the board's, so Back closes it. The
     entry says that the board is right below it: one opened from a link has nothing below to go back to. */
  const push = (id: SectionId) => window.history.pushState({ board: true }, "", `#${id}`);
  const swapAddress = (hash: string) => window.history.replaceState({ board: window.history.state?.board === true }, "", KEYBOARD_PATH + hash);

  /** Opens a section with no show: for links, reduced motion, and while there is no 3D. */
  function enter(id: SectionId, anchor: string | null = null) {
    set({ mode: "section", panel: { id, anchor, from: null, closing: false }, opened: mark(id), hint: null, help: false, finish: false, falling: false });
    world?.inside(id);
  }
  /** From one open section to another. */
  function turn(id: SectionId, anchor: string | null) {
    const was = view.panel?.id;
    if (was && was !== id) { world?.swap(was, id); sound.ui(); }
    set({ panel: { id, anchor, from: null, closing: false }, opened: mark(id) });
  }
  /** Out of a section: the page shrinks away and Thock jumps back onto the board. */
  function leave() {
    const { panel } = view;
    if (!panel || view.mode !== "section") return;
    sound.close();
    set({ panel: { ...panel, closing: true }, mode: world ? "closing" : view.scene === "none" ? "intro" : "play" });
    world?.surface(panel.id);
  }

  const session = {
    get view() { return view; },
    subscribe(tell: () => void) {
      listeners.add(tell);
      return () => { listeners.delete(tell); };
    },

    /* ------------------------------------------------------------ the page */
    /** The page is on screen: what this browser prefers, what the visitor chose last time, and the address. */
    begin() {
      const matches = (q: string) => window.matchMedia(q).matches;
      calm = matches("(prefers-reduced-motion: reduce)");
      sound.wake();
      set({ touch: view.touch ?? matches("(pointer: coarse)"), sound: sound.enabled, music: sound.music, falling: view.falling && !calm });
      session.route();
    },
    /** The address has changed (Back, Forward, a link to a section), or the page has just opened at it. */
    route() {
      goingBack = false;
      const id = sectionInHash(window.location.hash), { mode, panel } = view;
      if (!id) { leave(); return; }
      if (mode === "section") { if (panel?.id !== id) turn(id, null); }
      else if (mode === "intro" || mode === "play") enter(id);
    },
    start() {
      if (view.mode !== "intro" || !world) return;
      set({ mode: "play" });
      world.start(true);
    },
    /** From the keys at the top, the tabs or a button: on the board Thock does the slam by himself, from
        inside a section the page changes. */
    open(id: SectionId, anchor: string | null = null) {
      const { mode } = view;
      if (mode === "section") { turn(id, anchor); swapAddress(`#${id}`); return; }
      if (mode === "intro") { set({ mode: "play", falling: false }); world?.start(false); }
      if (!world || calm) { enter(id, anchor); push(id); return; }
      set({ help: false, finish: false });
      world.travel(id); // or as soon as he is back on his feet
    },
    close() {
      if (view.mode !== "section" || goingBack) return;
      if (window.history.state?.board) { goingBack = true; window.history.back(); return; } // and `route` does the rest
      swapAddress("");
      leave();
    },
    /** The page of a section has finished opening, or closing. */
    shown() {
      if (!view.panel || view.panel.closing) return;
      if (view.mode !== "section") set({ mode: "section" });
      world?.sleep(true);
    },
    gone: () => set({ panel: null }),
    help(open = !view.help) { if (view.mode === "play" || !open) set({ help: open }); },
    dismiss: () => set({ finish: false }),
    touch(on: boolean) { if (view.touch !== on) set({ touch: on }); },
    toggleSound() {
      sound.setEnabled(!sound.enabled);
      set({ sound: sound.enabled });
      if (sound.enabled) sound.ui();
    },
    toggleMusic() {
      const on = !sound.music;
      if (on && !sound.enabled) sound.setEnabled(true); // music with the sound off would be a button that does nothing
      sound.setMusic(on);
      set({ sound: sound.enabled, music: on });
    },
    toast(text: string) {
      window.clearTimeout(toastTimer);
      set({ toast: text });
      toastTimer = window.setTimeout(() => set({ toast: "" }), 2600);
    },

    /* ------------------------------------------------------------ the world */
    /** The 3D is running. It takes over at the point the visitor has reached. */
    attach(w: World) {
      world = w;
      w.mark(view.opened);
      if (view.panel) w.inside(view.panel.id);
      else if (view.mode === "play") w.start(false);
      else if (view.falling) w.arrive();
      set({ scene: "live" });
      if (view.panel && !view.panel.closing) w.sleep(true);
    },
    /** It has stopped: the page was left, or the browser took the graphics away (`lost`, maybe for good). */
    detach(lost = false) {
      world = null;
      const mode = view.mode === "breaking" || view.mode === "closing" ? "play" : view.mode;
      set({ scene: lost ? "none" : "loading", mode, hint: null, falling: view.falling && !lost });
    },
    /** A slam has broken a section's key. */
    breaking: (id: SectionId) => set({ mode: "breaking", opened: mark(id), hint: null }),
    /** And now its page opens, from that point on the screen. */
    opening(id: SectionId, from: { x: number; y: number }) {
      set({ panel: { id, anchor: null, from, closing: false } });
      push(id);
    },
    /** Thock stands on the board again. Returns whether that was the last of the seven. */
    surfaced() {
      set({ mode: "play" });
      if (sectionInHash(window.location.hash)) session.route(); // Forward was pressed while he was on his way
      return view.opened.length === sections.length;
    },
    /** He has landed from the main page: now the words. */
    landed: () => set({ falling: false }),
    hint(id: HintId | null) { if (view.hint !== id) set({ hint: id }); },
    celebrate: () => set({ finish: true, hint: null }),
    night(on: boolean) { if (view.night !== on) set({ night: on }); },
  };
  return session;
}
export type Session = ReturnType<typeof createSession>;
