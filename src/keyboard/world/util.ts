/* Maths, easing and timers for the keyboard's world. */
export const TAU = Math.PI * 2;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Ease toward a value at a rate that doesn't depend on the frame rate. */
export const damp = (a: number, b: number, rate: number, dt: number) => a + (b - a) * (1 - Math.exp(-rate * dt));
export const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** From one angle toward another, the short way round. */
export function angLerp(a: number, b: number, t: number) {
  const d = ((((b - a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
  return a + d * t;
}

/** Smooth noise along a line, 0…1: the camera's shake. */
const hash = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export function noise(x: number) {
  const i = Math.floor(x), f = x - i;
  return lerp(hash(i), hash(i + 1), f * f * (3 - 2 * f));
}

export type Ease = (t: number) => number;
export const ease = {
  linear: (t: number) => t,
  inOutQuad: (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  outCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
};

type Tween = { t: number; dur: number; ease: Ease; update?: (e: number) => void; done?: () => void; game: boolean; tag: string };
type TweenOptions = { delay?: number; dur?: number; ease?: Ease; update?: (e: number) => void; done?: () => void; game?: boolean; tag?: string };

/** Timers and tweens. They run on real time unless `game` is set, so the freeze-frame of a big hit never
    stalls a cutscene. A `tag` names one so that it can be cancelled. */
export function createTweens() {
  const list: Tween[] = [];
  const add = (o: TweenOptions) => {
    list.push({ t: -(o.delay ?? 0), dur: o.dur ?? 0, ease: o.ease ?? ease.linear, update: o.update, done: o.done, game: !!o.game, tag: o.tag ?? "" });
  };
  return {
    add,
    after: (delay: number, done: () => void, tag?: string) => add({ delay, done, tag }),
    update(real: number, dt: number) {
      for (let i = list.length - 1; i >= 0; i--) {
        const tw = list[i];
        if (!tw) continue; // one that finished cancelled others
        tw.t += tw.game ? dt : real;
        if (tw.t < 0) continue;
        const k = tw.dur > 0 ? Math.min(tw.t / tw.dur, 1) : 1;
        tw.update?.(tw.ease(k));
        if (k < 1) continue;
        const at = list.indexOf(tw);
        if (at >= 0) list.splice(at, 1);
        tw.done?.();
      }
    },
    cancel(tag: string) {
      for (let i = list.length - 1; i >= 0; i--) if (list[i].tag === tag) list.splice(i, 1);
    },
  };
}
export type Tweens = ReturnType<typeof createTweens>;
