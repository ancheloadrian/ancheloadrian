import { sound } from "../sound";
import { clamp } from "./util";

/* The keyboard and the touch controls, reduced to one small set of wishes that the character reads at
   every step. Escape and Enter belong to the page (ui/keyboard-page.tsx): they also work without 3D. */

export type Controls = {
  x: number; z: number;
  /** Pressed since the last step. */
  jump: boolean; slam: boolean;
  jumpHeld: boolean;
  /** The slam came from the touch button, which does the hop as well. */
  slamTouch: boolean;
};
export const IDLE: Controls = { x: 0, z: 0, jump: false, slam: false, jumpHeld: false, slamTouch: false };

/** The parts of the page that take a finger: the picture, the stick and its knob, the two buttons. */
export type Handles = { board: HTMLElement; pad: HTMLElement; knob: HTMLElement; jump: HTMLElement; slam: HTMLElement };

type Options = {
  handles: Handles;
  signal: AbortSignal;
  playing: () => boolean;
  /** The visitor's own keyboard, key by key. */
  pressed: (code: string) => void;
  /** A finger has touched the screen: bring out the touch controls. */
  touched: () => void;
  stickToWorld: (x: number, y: number) => { x: number; z: number };
  gridAngles: number[];
};

const MOVES: Record<string, [x: number, z: number]> = {
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
};
const SHIFT = ["ShiftLeft", "ShiftRight"];
/** How far the knob travels, in px. */
const REACH = 46;

export function createInput({ handles, signal, playing, pressed, touched, stickToWorld, gridAngles }: Options) {
  const { board, pad, knob, jump, slam } = handles;
  const down = new Set<string>();
  const now: Controls = { ...IDLE };
  /** The stick: where the knob is (−1…1), whose finger it is, and where its centre is on the screen. */
  const stick = { x: 0, y: 0, id: -1, cx: 0, cy: 0 };
  let jumpTouched = false;

  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || !playing()) return;
    const { code } = e, move = code in MOVES, slams = SHIFT.includes(code);
    if (e.target instanceof Element && e.target.closest("button, a") && (code === "Space" || code === "Enter")) return; // a focused button does its job
    if (move || slams || code === "Space") e.preventDefault();
    if (e.repeat) return;
    sound.unlock();
    down.add(code);
    if (code === "Space") now.jump = true;
    if (slams) now.slam = true;
    pressed(code);
  }, { signal });
  window.addEventListener("keyup", (e) => down.delete(e.code), { signal });
  // a phone only lets sound start, or start again after a call or a switch of app, from the end of a tap
  for (const type of ["touchend", "pointerup", "click"]) window.addEventListener(type, () => sound.unlock(), { capture: true, passive: true, signal });

  /* ------------------------------------------------------------ the stick, on the left */
  const steer = (e: PointerEvent) => {
    let dx = e.clientX - stick.cx, dy = e.clientY - stick.cy;
    const far = Math.max(1, Math.hypot(dx, dy) / REACH);
    dx /= far; dy /= far;
    stick.x = dx / REACH; stick.y = -dy / REACH;
    knob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  };
  /** A thumb takes the stick. On the pad the stick stays where it is drawn. Anywhere else on the left of the
      board the pad comes to the thumb, so nobody has to look down to find it again. */
  function grab(e: PointerEvent, by: HTMLElement) {
    if (stick.id >= 0 || !playing()) return;
    e.preventDefault();
    pad.toggleAttribute("data-live", true);
    pad.style.transform = "";
    const r = pad.getBoundingClientRect(), half = r.width / 2, x = r.left + half, y = r.top + half;
    Object.assign(stick, { id: e.pointerId, cx: x, cy: y });
    if (by !== pad) {
      stick.cx = clamp(e.clientX, half + 6, Math.max(half + 6, window.innerWidth - half - 6));
      stick.cy = clamp(e.clientY, half + 6, Math.max(half + 6, window.innerHeight - half - 6));
      pad.style.transform = `translate(${(stick.cx - x).toFixed(1)}px, ${(stick.cy - y).toFixed(1)}px)`;
    }
    steer(e);
    try { by.setPointerCapture(e.pointerId); } catch { /* the finger has gone already */ }
  }
  function letGo() {
    Object.assign(stick, { id: -1, x: 0, y: 0 });
    knob.style.transform = pad.style.transform = "";
    pad.removeAttribute("data-live");
  }
  pad.addEventListener("pointerdown", (e) => grab(e, pad), { signal });
  board.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    touched();
    if (e.clientX <= window.innerWidth * 0.56) grab(e, board); // the right side belongs to the two buttons
  }, { signal });
  for (const el of [pad, board]) {
    el.addEventListener("pointermove", (e) => { if (stick.id === e.pointerId) steer(e); }, { signal });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"] as const) el.addEventListener(type, (e) => { if (stick.id === e.pointerId) letGo(); }, { signal });
  }

  /* ------------------------------------------------------------ the two buttons, on the right */
  function button(el: HTMLElement, press: () => void, release = () => {}) {
    el.addEventListener("pointerdown", (e) => { e.preventDefault(); press(); el.toggleAttribute("data-down", true); }, { signal });
    for (const type of ["pointerup", "pointercancel", "pointerleave"]) el.addEventListener(type, () => { release(); el.removeAttribute("data-down"); }, { signal });
    el.addEventListener("contextmenu", (e) => e.preventDefault(), { signal });
  }
  button(jump, () => { now.jump = jumpTouched = true; }, () => { jumpTouched = false; });
  button(slam, () => { now.slam = now.slamTouch = true; });
  pad.addEventListener("contextmenu", (e) => e.preventDefault(), { signal });
  // the first touch anywhere brings out the touch controls, for laptops with touch screens
  window.addEventListener("touchstart", touched, { passive: true, signal });

  /** Leaving the page mid-drag (a call, a notification, another app) must not leave Thock walking on his own. */
  function drop() {
    down.clear();
    Object.assign(now, IDLE);
    jumpTouched = false;
    letGo();
    for (const el of [jump, slam]) el.removeAttribute("data-down");
  }
  window.addEventListener("blur", drop, { signal });
  document.addEventListener("visibilitychange", drop, { signal });

  // the guide lines on the pad run the way the keyboard's rows and columns do on the screen
  [...pad.querySelectorAll<HTMLElement>("[data-axis]")].forEach((line, i) => { line.style.transform = `rotate(${(-gridAngles[i]).toFixed(1)}deg)`; });

  return {
    /** Once per frame. A press stays set until a step has used it (`used`). */
    poll(): Controls {
      let x = 0, z = 0;
      for (const code of down) { const m = MOVES[code]; if (m) { x += m[0]; z += m[1]; } }
      const held = Math.hypot(x, z), pushed = Math.hypot(stick.x, stick.y);
      if (held) { x /= held; z /= held; }
      else if (pushed > 0.2) {
        const d = stickToWorld(stick.x / pushed, stick.y / pushed), f = clamp((pushed - 0.2) / 0.55, 0.35, 1);
        x = d.x * f; z = d.z * f;
      }
      now.x = clamp(x, -1, 1); now.z = clamp(z, -1, 1);
      now.jumpHeld = down.has("Space") || jumpTouched;
      return now;
    },
    used() { now.jump = now.slam = now.slamTouch = false; },
    drop,
  };
}
export type Input = ReturnType<typeof createInput>;
