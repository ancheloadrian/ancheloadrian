import type { Anim } from "./anim";
import type { Board, Key } from "./board";
import type { Cam } from "./cam";
import type { Char } from "./char";
import type { Fx } from "./fx";
import { sound } from "../sound";
import { TOP_Y } from "./config";
import { TAU, clamp, type Tweens } from "./util";

/* Thock falls in from the main page. He left it through the bottom of the screen, as large as he stood on
   the headline; here he comes in at the top at that size and falls away from the visitor, head over heels,
   down to the space bar, while the camera goes after him. He hits it hard, lies flat for a moment, and the
   camera draws back to show where he has landed. */

/** Seconds from the top of the screen to the space bar, flat on it, up again and waving, and the camera's way
    back to the title shot. */
const FALL = 1.25, FLAT = 0.6, WAVE = 0.55, BACK = 1.5;
/** How tall he is when he comes in, as a share of the screen's height; his own height in world units. */
const TALL = 0.24, HEIGHT = 0.535;

type Gear = { space: Key; char: Char; anim: Anim; fx: Fx; cam: Cam; board: Board; tweens: Tweens; heavy: (x: number, y: number, z: number, key: Key | null) => void };

export function createArrival({ space, char, anim, fx, cam, board, tweens, heavy }: Gear) {
  let t = -1; // seconds into the fall; −1: he isn't falling
  let big = 1, above = 1; // his size at the top, and how far above the space bar that is (in screens)
  let landed: (() => void) | null = null;

  function place(u: number) {
    const left = 1 - u * (0.7 + 0.3 * u); // he left the last page falling, so he comes in at speed
    const s = 1 / (1 / big + (1 - 1 / big) * Math.pow(u, 2.7)); // as things shrink when they fall away from you
    // straight above the space bar on the screen, and in front of everything until he gets there
    char.pos.set(space.x, TOP_Y, space.z).addScaledVector(cam.up, above * left * cam.height).addScaledVector(cam.back, 40 * left);
    anim.size(s);
    anim.tumble(-left * 1.75 * TAU);
  }
  function impact() {
    t = -1;
    const { x, z } = space;
    char.arrived(space, FLAT);
    heavy(x, TOP_Y, z, space);
    sound.impact(true);
    board.ripple(x, z, 1);
    board.ring(x, z, null, 1.5, { speed: 17, reach: 30, width: 1.4 });
    fx.dust(x, TOP_Y + 0.04, z, 14, 0.4, 1.4, 0.2);
    fx.stars(x, TOP_Y + 0.55, z, 0.9);
    cam.shake(0.95);
    tweens.after(FLAT, () => anim.wave(), "arrival");
    tweens.after(FLAT + WAVE, () => {
      cam.toTitle(BACK);
      landed?.();
      landed = null;
    }, "arrival");
  }

  return {
    begin(done: () => void) {
      landed = done;
      t = 0;
      const at = cam.project(space.x, TOP_Y, space.z);
      big = (TALL * cam.height) / HEIGHT;
      above = at.y / window.innerHeight - 0.02; // his boots are in the picture already when it fades in
      char.arrive();
      anim.face(cam.yawToCamera());
      cam.chase(space, FALL);
      place(0);
    },
    /** That's enough of it: he stands on the space bar. */
    finish() {
      tweens.cancel("arrival");
      if (t >= 0) char.placeOn(space);
      t = -1; landed = null;
    },
    update(dt: number) {
      if (t < 0) return;
      t += dt;
      place(clamp(t / FALL, 0, 1));
      if (t >= FALL) impact();
    },
  };
}
