import type { Session } from "../session";
import { say, tag } from "../words";
import type { Board, Key } from "./board";
import type { Cam } from "./cam";
import type { Char } from "./char";
import { PAL, TOP_Y } from "./config";
import { clamp } from "./util";

/* The label that hangs over the section key Thock is near, and the ring on the touch button that says a
   slam would open it. Both follow the 3D every frame, so they are written straight to the page. */

/** How near is near (world units). */
const NEAR = 3.1;

export function createLabel(el: HTMLElement, slam: HTMLElement, dock: HTMLElement, board: Board, char: Char, cam: Cam, session: Session) {
  const part = (name: string) => el.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
  const letter = part("key"), name = part("name"), how = part("how");
  const coloured = board.keys.filter((k) => k.section);
  const light = board.key("Fn"); // the one plain key that does something
  const now = { key: null as Key | null, how: "", shift: "", w: 0, h: 0, shown: false };
  let under = 0; // where the row of keys at the top of the screen ends

  const show = (on: boolean) => { if (on !== now.shown) { now.shown = on; el.toggleAttribute("data-show", on); } };
  function write(key: Key, text: string) {
    const s = key.section;
    Object.assign(now, { key, how: text });
    el.style.setProperty("--c", s?.color ?? PAL.capMod);
    letter.textContent = s?.key ?? "Fn";
    name.textContent = s?.name ?? tag.light;
    how.textContent = text;
    now.w = el.offsetWidth || 1; now.h = el.offsetHeight;
  }

  return {
    /** The layout has changed. */
    measure() {
      under = dock.getBoundingClientRect().bottom;
      now.key = null;
    },
    update() {
      const { mode, touch, finish } = session.view;
      if (mode !== "play") { show(false); return; }
      const { x, z } = char.pos;
      let best: Key | null = null, d = NEAR;
      for (const k of coloured) {
        const far = Math.hypot(k.x - x, k.z - z);
        if (!k.broken && far < d) { d = far; best = k; }
      }
      if (char.key === light) best = light;
      const over = !!best?.section && char.state === "play" && Math.abs(x - best.x) <= best.hx && Math.abs(z - best.z) <= best.hz;
      slam.toggleAttribute("data-armed", char.airborne || over);
      slam.toggleAttribute("data-hot", over);
      if (!best) { show(false); return; }

      const text = char.key === best ? say(tag.how, !!touch) : best.opened ? tag.opened : "";
      if (best !== now.key || text !== now.how) write(best, text);
      // it hangs over its key, but stays whole on a narrow screen; its pointer stays on the key
      const at = cam.project(best.x, TOP_Y + 1.05, best.z), W = window.innerWidth, half = now.w / 2 + 8;
      const cx = half * 2 >= W ? W / 2 : clamp(at.x, half, W - half);
      const shift = `${clamp(cx - at.x, 16 - now.w / 2, now.w / 2 - 16).toFixed(0)}px`;
      if (shift !== now.shift) { now.shift = shift; el.style.setProperty("--shift", shift); }
      el.style.transform = `translate(${cx.toFixed(1)}px, ${(at.y - 14).toFixed(1)}px) translate(-50%, -100%)`;
      // a key far up the screen would put its label under the row of keys: wait until it comes nearer
      show(at.y - 14 - now.h > under + 4 && !(finish && touch));
    },
  };
}
