/* Every sound on the keyboard page is made with Web Audio; there are no audio files. One voice for the
   whole document: browsers limit how many audio contexts a page may open. Sound is on until the visitor
   turns it off, music off until they turn it on, and both choices are remembered. Nothing is heard
   before the visitor has clicked, tapped or pressed a key somewhere on the site. */

const SOUND = "kbd-sound", MUSIC = "kbd-music";
const LOUD = 0.55, MUSIC_VOL = 0.6;
const BAR = (60 / 112.5) * 4;
/** C, G, A minor, F: a bass note, then the notes of the arpeggio. */
const CHORDS = [[48, 64, 67, 72, 76], [43, 62, 67, 71, 74], [45, 64, 69, 72, 76], [41, 60, 65, 69, 72]];
const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

const stored = (key: string) => {
  try { return localStorage.getItem(key); } catch { return null; } // storage may be blocked
};
const store = (key: string, on: boolean) => {
  try { localStorage.setItem(key, on ? "1" : "0"); } catch { /* it just isn't remembered */ }
};

let ctx: AudioContext | null = null;
let master: GainNode, musicGain: GainNode, hiss: AudioBuffer;
let on = true, musicOn = false;
let here = false; // the visitor is on the keyboard page
let timer = 0, nextBar = 0, bar = 0;

/** A gain that starts silent, swells to `vol` in `attack` seconds and dies away by `dur`. */
function envelope(t: number, vol: number, attack: number, dur: number) {
  const g = ctx!.createGain();
  g.gain.value = 0.0001; // or it would be at full volume until its first scheduled value
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  return g;
}
function tone(type: OscillatorType, f0: number, f1: number, dur: number, vol: number, delay = 0) {
  if (!ctx || !on || ctx.state !== "running") return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = envelope(t, vol, 0.008, dur);
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + dur + 0.03);
}
function noise(type: BiquadFilterType, f0: number, f1: number, q: number, dur: number, vol: number, delay = 0) {
  if (!ctx || !on || ctx.state !== "running") return;
  const t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = envelope(t, vol, 0.006, dur);
  s.buffer = hiss; s.loop = true;
  f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  s.connect(f).connect(g).connect(master);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.03);
}

/** Music: a quiet four-chord loop on plucked tines. The second, brighter tone dies fast, like a kalimba's. */
function pluck(t: number, f: number, vol: number, dur: number) {
  for (const [freq, v, attack, d] of [[f, vol, 0.006, dur], [f * 3.01, vol * 0.26, 0.004, dur * 0.22]]) {
    const o = ctx!.createOscillator();
    o.frequency.value = freq;
    o.connect(envelope(t, v, attack, d)).connect(musicGain);
    o.start(t); o.stop(t + d + 0.05);
  }
}
/** Notes are booked a little ahead on the audio clock, so the loop keeps time whatever the frame rate does. */
function pump() {
  if (!ctx || !musicOn || ctx.state !== "running" || document.hidden) return;
  if (nextBar < ctx.currentTime + 0.05) nextBar = ctx.currentTime + 0.08;
  while (nextBar < ctx.currentTime + 0.9) {
    const ch = CHORDS[bar % 4], e = BAR / 8;
    pluck(nextBar, hz(ch[0]), 0.2, e * 3.6);
    pluck(nextBar + e * 4, hz(ch[0]), 0.14, e * 3);
    const order = Math.floor(bar / 4) % 2 === 0 ? [1, 2, 3, 4, 3, 2, 3, 2] : [4, 3, 2, 1, 2, 3, 4, 3]; // one pass climbs, the next falls
    order.forEach((n, k) => pluck(nextBar + k * e, hz(ch[n]), k % 2 ? 0.065 : 0.1, e * 2.4));
    bar++;
    nextBar += BAR;
  }
}
function play(go: boolean) {
  window.clearInterval(timer);
  timer = go && ctx ? window.setInterval(pump, 250) : 0;
  if (timer) pump();
}

function levels() {
  master.gain.value = on ? LOUD : 0;
  musicGain.gain.value = musicOn ? MUSIC_VOL : 0;
}

const { random } = Math;
export const sound = {
  get enabled() { return on; },
  get music() { return musicOn; },

  /** Starts the audio. It only works during a click, a tap or a key press, or after one in this document. */
  unlock() {
    if (!ctx) {
      try { ctx = new AudioContext(); } catch { return; }
      master = ctx.createGain();
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.connect(master);
      levels();
      hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      hiss.getChannelData(0).forEach((_, i, d) => { d[i] = random() * 2 - 1; });
    }
    // every time: an iPhone stops the audio for a call or a trip to another app, and `rest` may have just run
    if (ctx.state !== "closed") ctx.resume().catch(() => {});
    if (here && musicOn && !timer) play(true);
  },
  /** The visitor comes to the page: what they chose last time, and on with it if the audio has been
      started before (they fell in from the main page, or came back). */
  wake() {
    here = true;
    on = stored(SOUND) !== "0";
    musicOn = stored(MUSIC) === "1";
    if (ctx) { levels(); sound.unlock(); }
  },
  /** Quiet while nobody is on the page. */
  rest() {
    here = false;
    play(false);
    ctx?.suspend().catch(() => {});
  },
  setEnabled(v: boolean) {
    on = v;
    if (ctx) levels();
    store(SOUND, on);
  },
  setMusic(v: boolean) {
    musicOn = v;
    store(MUSIC, v);
    if (!ctx) return;
    musicGain.gain.setTargetAtTime(v ? MUSIC_VOL : 0, ctx.currentTime, 0.12);
    play(v);
  },

  step: () => noise("highpass", 1900, 0, 0.7, 0.03, 0.05),
  /** A keycap bottoming out, the sound Thock is named after. Wider keys sound lower. */
  thock(v = 0.7, width = 1) {
    noise("lowpass", 1150, 320, 1, 0.07, 0.36 * v);
    tone("sine", 215 - Math.min(width, 6) * 15, 92, 0.09, 0.4 * v);
    noise("highpass", 3200, 0, 0.7, 0.014, 0.08 * v);
  },
  thud() { noise("lowpass", 520, 150, 1, 0.1, 0.3); tone("sine", 140, 62, 0.12, 0.3); },
  jump: () => tone("triangle", 330, 650, 0.13, 0.15),
  wind() { noise("bandpass", 2700, 480, 2, 0.26, 0.22); tone("sawtooth", 520, 120, 0.2, 0.04); },
  impact(big: boolean) {
    tone("sine", big ? 130 : 165, 38, big ? 0.45 : 0.24, big ? 0.9 : 0.6);
    noise("lowpass", 950, 120, 1, big ? 0.3 : 0.17, big ? 0.7 : 0.42);
  },
  crack() { for (let i = 0; i < 6; i++) noise("highpass", 2500 + random() * 2600, 0, 1, 0.022, 0.3, i * 0.012 + random() * 0.01); },
  shatter() {
    noise("bandpass", 3300, 900, 0.8, 0.42, 0.5);
    for (let i = 0; i < 7; i++) tone("triangle", 1800 + random() * 3400, 0, 0.06, 0.085, random() * 0.32);
  },
  yelp() { tone("triangle", 980, 250, 0.5, 0.13); tone("sine", 1320, 300, 0.5, 0.05); },
  splat() { noise("lowpass", 720, 190, 1, 0.12, 0.4); tone("sine", 205, 70, 0.14, 0.25); },
  respawn() { tone("triangle", 523, 0, 0.09, 0.13); tone("triangle", 784, 0, 0.15, 0.13, 0.085); },
  open() { noise("lowpass", 280, 3300, 0.7, 0.55, 0.15); tone("sine", 220, 660, 0.5, 0.07); },
  close() { noise("lowpass", 2600, 300, 0.7, 0.4, 0.13); tone("sine", 620, 240, 0.35, 0.06); },
  rebuild: () => [523, 659, 784, 1047].forEach((f, i) => tone("triangle", f, 0, 0.1, 0.1, i * 0.075)),
  ui: () => tone("sine", 880, 0, 0.045, 0.06),
  deny: () => tone("square", 185, 150, 0.08, 0.04),
  tick: () => noise("highpass", 2600, 0, 0.8, 0.012, 0.035),
  finish() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone("triangle", f, 0, 0.18, 0.12, i * 0.09)); tone("sine", 1568, 0, 0.6, 0.06, 0.5); },
};
