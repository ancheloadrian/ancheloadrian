// npm run design:frames — captures the reference frames in design/frames/ from a
// running server (npm run dev, or npm run build && npm run start for exact prod output).
//
//   node scripts/design-frames.mjs                 all frames
//   node scripts/design-frames.mjs landing design  only frames whose name contains a word
//
// Frames are named <viewport>-<nn>-<state>.png. After any visible change, recapture
// the affected frames and commit them with the code (see CLAUDE.md, design sync).
// Thock's fall and the keyboard page run on the clock, so they are stepped by hand here; the keyboard's
// frames need the dev server for that (window.__keyboard, see docs/keyboard.md).
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { ROOT, baseUrl, ensureServer, hideDevOverlay, launch } from "./lib/browser.mjs";

/** Where to stand for each state. at: "top" | "h:<fraction of the landing screen>" |
    "seg:<segment>:<fraction>" | "#<section id>" | "up:#<section id>" (arrive by scrolling
    up, which brings the section bar) | "open:<address>" (click the link to it on the page) |
    "page:<address>" (go straight there) | "hits:<seconds>" (five hits on Thock, and that long after the
    last one) | "keyboard:<section or moment>" (the keyboard page, see `play`). `past` scrolls that much
    further, as a fraction of the screen. */
export const STATES = [
  { n: "01", name: "landing", at: "top" },
  { n: "02", name: "jump", at: "h:0.42" },
  { n: "03", name: "workspace-greet", at: "seg:hold:0.3" },
  { n: "04", name: "chapter-design", at: "seg:design:0.5" },
  { n: "05", name: "chapter-frontend", at: "seg:frontend:0.5" },
  { n: "06", name: "chapter-backend", at: "seg:backend:0.5" },
  { n: "07", name: "chapter-delivery", at: "seg:delivery:0.5" },
  { n: "08", name: "work", at: "#work" },
  { n: "09", name: "about", at: "#about" },
  { n: "10", name: "experience", at: "#experience" },
  { n: "11", name: "contact", at: "#contact" },
  { n: "12", name: "case-study", at: "open:/work/herth-buss" },
  { n: "13", name: "section-bar", at: "up:#about" },
  { n: "14", name: "visuals", at: "#visuals", past: 0.14 },
  { n: "15", name: "images-3d", at: "#images" },
  { n: "16", name: "case-page", at: "page:/work/vouch-sales" },
  { n: "17", name: "thock-falls", at: "hits:0.92" },
  { n: "18", name: "keyboard-lands", at: "keyboard:lands" },
  { n: "19", name: "keyboard-title", at: "keyboard:title" },
  { n: "20", name: "keyboard-play", at: "keyboard:play" },
  { n: "21", name: "keyboard-slam", at: "keyboard:slam" },
  { n: "22", name: "keyboard-about", at: "keyboard:#about" },
  { n: "23", name: "keyboard-experience", at: "keyboard:#experience" },
  { n: "24", name: "keyboard-projects", at: "keyboard:#projects" },
  { n: "25", name: "keyboard-skills", at: "keyboard:#skills" },
  { n: "26", name: "keyboard-education", at: "keyboard:#education" },
  { n: "27", name: "keyboard-resume", at: "keyboard:#resume" },
  { n: "28", name: "keyboard-contact", at: "keyboard:#contact" },
  { n: "29", name: "keyboard-finish", at: "keyboard:finish" },
  { n: "30", name: "keyboard-night", at: "keyboard:night" },
];
// The phone is an iPhone in Safari with its bars showing (390 × 664), which is what a visitor
// first sees; the full 844 px never happens in a browser and hides layout problems.
const VIEWPORTS = [
  { id: "desktop", width: 1440, height: 900, mobile: false },
  { id: "phone", width: 390, height: 664, mobile: true },
];
// The other layouts (see design/specs/07-responsive.md), then the fallbacks: without WebGL
// (posters) and with reduced motion.
const VARIANTS = [
  { id: "laptop-short", width: 1366, height: 657, mobile: false, states: ["landing", "workspace-greet", "chapter-frontend", "keyboard-title"] },
  { id: "tablet", width: 768, height: 1024, mobile: true, states: ["landing", "chapter-delivery", "keyboard-play"] },
  { id: "phone-short", width: 375, height: 553, mobile: true, states: ["landing", "chapter-backend", "keyboard-title"] },
  { id: "phone-landscape", width: 844, height: 390, mobile: true, states: ["landing", "chapter-design", "keyboard-title", "keyboard-play"] },
  { id: "desktop-nowebgl", width: 1440, height: 900, mobile: false, webgl: false, states: ["landing", "chapter-design", "keyboard-title"] },
  { id: "desktop-reduced", width: 1440, height: 900, mobile: false, reduced: true, states: ["landing", "chapter-frontend"] },
];

const filter = process.argv.slice(2);
const wanted = (name) => filter.length === 0 || filter.some((f) => name.includes(f));
const base = baseUrl();
await ensureServer(base);
const out = join(ROOT, "design", "frames");
mkdirSync(out, { recursive: true });

const NOW = new Date("2026-01-01T04:11:00Z"); // 09:41 in Colombo: About shows the local time, and the keyboard's light follows it
const sceneLive = (page) => page.waitForFunction(() => document.documentElement.dataset.scene === "live", null, { timeout: 120_000 });
const hit = async (page, vp) => {
  const { x, y, width, height } = await page.locator(".slot-thock").boundingBox(), at = [x + width * 0.42, y + height * 0.55];
  await (vp.mobile ? page.touchscreen.tap(...at) : page.mouse.click(...at));
};

/** Five hits on Thock on the headline, and `after` seconds more. The page's clock is stopped and wound on
    by hand, so that he is caught in the same place every time. */
async function knockOff(page, vp, after) {
  await page.clock.install({ time: NOW });
  await page.goto(`${base}/`, { waitUntil: "load" });
  await hideDevOverlay(page);
  await sceneLive(page);
  await page.waitForTimeout(1000); // the posters fade out
  await page.clock.pauseAt(new Date(NOW.getTime() + 60_000));
  for (let i = 1; i <= 5; i++) {
    await hit(page, vp);
    await page.clock.runFor(i < 5 ? 450 : after * 1000);
  }
}

/** The keyboard page at one of its moments, or at "#<section>". */
async function play(page, vp, at) {
  const section = at.startsWith("#");
  if (at === "lands") { // the way a visitor gets there, so that he falls in
    await page.goto(`${base}/`, { waitUntil: "load" });
    await sceneLive(page);
    for (let i = 1; i <= 5; i++) { await hit(page, vp); await page.waitForTimeout(250); }
    await page.waitForURL("**/keyboard", { timeout: 60_000 });
  } else {
    await page.goto("about:blank"); // from one section to the next only the # changes, and that loads nothing
    await page.goto(`${base}/keyboard${section ? at : ""}`, { waitUntil: "load" });
  }
  await hideDevOverlay(page);
  if (vp.webgl === false) { await page.waitForTimeout(1500); return; } // a menu: nothing moves
  await page.waitForFunction(() => document.querySelector(".kb")?.dataset.scene3d === "live", null, { timeout: 120_000 });
  if (section) { await page.waitForTimeout(2500); return; } // Thock has stepped out of his picture
  const game = (f, arg) => page.evaluate(f, arg);
  if (!(await game(() => !!window.__keyboard))) throw new Error("the keyboard's frames need the dev server (npm run dev)");
  await game(() => window.__keyboard.hold());
  if (at === "lands") await game(() => { const g = window.__keyboard; g.advance(Math.max(0.05, 0.8 - g.char.stateT)); }); // on his way down to the space bar
  else if (at === "title") await game(() => window.__keyboard.advance(1));
  else {
    await game((at) => { const g = window.__keyboard; if (at === "night") { g.daylight.set("night"); g.setLook(g.daylight.look()); } g.session.start(); }, at);
    await page.waitForTimeout(400); // the card slides away
    await game((code) => { const g = window.__keyboard; g.char.placeOn(g.board.key(code)); g.advance(2.5); }, at === "slam" ? "KeyP" : at === "finish" ? "Space" : "KeyO");
    if (at === "slam") { // on the coloured key he jumps, slams, and breaks through
      await page.keyboard.press("Space");
      await game(() => window.__keyboard.advance(0.24));
      await page.keyboard.press("Shift");
      await game(() => window.__keyboard.advance(0.42));
    } else if (at === "finish") {
      await game(() => {
        const g = window.__keyboard;
        for (const k of g.board.keys) if (k.section) { k.opened = true; g.session.breaking(k.section.id); g.session.surfaced(); }
        g.session.celebrate();
        g.advance(1);
      });
    }
  }
  await page.waitForTimeout(900); // the label and the line at the bottom fade
}

/** A place on the main page, or a page of its own. */
async function stand(page, vp, s, problems) {
  const alone = s.at.startsWith("page:"); // a page without the 3D scene
  await page.goto(`${base}${alone ? s.at.slice(5) : "/"}`, { waitUntil: "load" });
  await hideDevOverlay(page);
  if (!alone) await page.waitForFunction(() => ["live", "static"].includes(document.documentElement.dataset.scene ?? ""), null, { timeout: 120_000 }).catch(() => problems.push("scene never became live/static"));
  if (s.at.startsWith("open:")) {
    await page.locator(`a[href="${s.at.slice(5)}"]`).first().evaluate((a) => { a.scrollIntoView({ block: "center", behavior: "instant" }); a.click(); });
    await page.locator("[role=dialog]").waitFor();
  } else if (!alone) {
    const y = await page.evaluate((at) => {
      const top = (el) => (el ? el.getBoundingClientRect().top + window.scrollY : 0);
      if (at === "top") return 0;
      if (at.startsWith("h:")) return document.querySelector("[data-hero]").offsetHeight * Number(at.slice(2));
      if (at.startsWith("seg:")) {
        const [, name, f] = at.split(":");
        const el = document.querySelector(`[data-segment="${name}"]`);
        return top(el) + el.getBoundingClientRect().height * Number(f);
      }
      if (at.startsWith("#")) return top(document.getElementById(at.slice(1)));
      if (at.startsWith("up:#")) return top(document.getElementById(at.slice(4)));
      return 0;
    }, s.at);
    const go = (top) => page.evaluate((t) => window.scrollTo({ top: t, behavior: "instant" }), top);
    if (s.at.startsWith("up:")) {
      await go(y + 300);
      await page.waitForTimeout(200);
    }
    await go(y + (s.past ?? 0) * vp.height);
  }
  // The demo film starts when it comes on screen: put its playhead back where the poster is.
  if (s.name === "visuals") {
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      const head = document.querySelector(".cut-tracks input");
      head.value = head.defaultValue;
      head.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }
  // Let the jump, the push-in and the springs settle (software WebGL runs at a few frames a
  // second), and on the landing let Thock finish the wave he opens with.
  await page.waitForTimeout(/^(h|seg):/.test(s.at) ? 4000 : s.at === "top" ? 3200 : 1500);
}

async function shoot(vp, all) {
  const name = (s) => `${vp.id}-${s.n}-${s.name}.png`, states = all.filter((s) => wanted(name(s)));
  if (!states.length) return;
  const browser = await launch({ webgl: vp.webgl !== false });
  const problems = [];
  const fresh = async () => {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
      isMobile: vp.mobile,
      hasTouch: vp.mobile,
      reducedMotion: vp.reduced ? "reduce" : "no-preference",
    });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
    return page;
  };
  const main = await fresh();
  await main.clock.setFixedTime(NOW);
  for (const s of states) {
    const file = name(s);
    const [kind, arg] = s.at.split(/:(.*)/);
    const page = kind === "hits" ? await fresh() : main; // a page of its own, because its clock is stopped
    if (kind === "hits") await knockOff(page, vp, Number(arg));
    else if (kind === "keyboard") await play(page, vp, arg);
    else await stand(page, vp, s, problems);
    // 256 colours are plenty for reference and keep the repository small
    await sharp(await page.screenshot()).png({ palette: true, quality: 95, effort: 8 }).toFile(join(out, file));
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (sideways > 0) problems.push(`${file}: the page is ${sideways}px wider than the viewport (sideways scroll)`);
    console.log(`design/frames/${file}`);
    if (page !== main) await page.context().close();
  }
  if (problems.length) console.warn(`${vp.id}:`, [...new Set(problems)].join("\n  "));
  await browser.close();
}

for (const vp of VIEWPORTS) await shoot(vp, STATES);
for (const v of VARIANTS) await shoot(v, STATES.filter((s) => v.states.includes(s.name)));
