import * as THREE from "three";
import { timeThere } from "../../ui/local-time";
import { toasts } from "../words";
import { clamp, lerp } from "./util";

/* The light on the desk follows the clock in Colombo, where Adrian works: day, a warm hour at sunrise and
   sunset, and a night in which the keyboard's own lights take over. Slamming the Fn key, which is where
   real keyboards keep their light switch, steps through the settings. */

/** Sri Lanka is 5 h 30 min ahead of UTC all year round. */
const OFFSET = 330;
const minutes = () => {
  const d = new Date();
  return (d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60 + OFFSET) % 1440;
};

/** Colombo is 7 degrees from the equator, so the sun is up from about six to about six in every season. */
function sky(min: number) {
  const ramp = (a: number, b: number) => { const u = clamp((min - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const near = (at: number, width: number) => Math.exp(-Math.pow((min - at) / width, 2));
  return { day: ramp(345, 415) * (1 - ramp(1060, 1130)), gold: Math.max(near(380, 34), near(1092, 38)) };
}

/** `sky` and `ground`: the soft light from above and below (`soft` is how much). `sun`: the main light
    (`light`). `mat`: a tint on the desk. `tint` and `glow`: the plain light under the keys; `pool`: how much
    of it reaches the desk. `lamp`: the small warm light Thock carries. `keys`: how much the coloured
    keycaps and Thock shine by themselves. */
const LOOKS = {
  day: { sky: "#e8efff", ground: "#2b3d6e", sun: "#fff2dc", mat: "#ffffff", tint: "#ffe9cc", soft: 1.95, light: 2.275, glow: 0.1, pool: 0, lamp: 0, keys: 0 },
  gold: { sky: "#fff0ec", ground: "#4a3d80", sun: "#ffc79a", mat: "#ffd9f4", tint: "#ffd9b0", soft: 1.82, light: 2.34, glow: 0.24, pool: 0.05, lamp: 0.06, keys: 0.05 },
  night: { sky: "#aebfff", ground: "#22306a", sun: "#cfdaff", mat: "#8fa2dc", tint: "#ffe3bd", soft: 1.465, light: 0.78, glow: 0.5, pool: 0.2, lamp: 0.36, keys: 0.36 },
};
const COLOURS = ["sky", "ground", "sun", "mat", "tint"] as const;
const LEVELS = ["soft", "light", "glow", "pool", "lamp", "keys"] as const;
export type Look = Record<(typeof COLOURS)[number], THREE.Color> & Record<(typeof LEVELS)[number], number>;

const read = (l: (typeof LOOKS)["day"]): Look => ({ ...l, sky: new THREE.Color(l.sky), ground: new THREE.Color(l.ground), sun: new THREE.Color(l.sun), mat: new THREE.Color(l.mat), tint: new THREE.Color(l.tint) });

/** One look on the way to another, 0…1. */
export function blend(a: Look, b: Look, t: number): Look {
  const out = { ...a };
  for (const c of COLOURS) out[c] = a[c].clone().lerp(b[c], t);
  for (const n of LEVELS) out[n] = lerp(a[n], b[n], t);
  return out;
}

const MODES = ["city", "day", "night"] as const;

export function createDaylight() {
  const day = read(LOOKS.day), gold = read(LOOKS.gold), night = read(LOOKS.night);
  let mode: (typeof MODES)[number] = "city";
  return {
    set(to: (typeof MODES)[number]) { mode = to; },
    /** The look for this moment: night, blended toward day by the height of the sun, then warmed near the horizon. */
    look(): Look {
      const s = mode === "day" ? { day: 1, gold: 0 } : mode === "night" ? { day: 0, gold: 0 } : sky(minutes());
      return blend(blend(night, day, s.day), gold, s.gold * 0.85);
    },
    /** The next setting, and what to say about it. */
    next() {
      mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
      return mode === "city" ? toasts.lightCity(timeThere()) : mode === "day" ? toasts.lightDay : toasts.lightNight;
    },
  };
}
