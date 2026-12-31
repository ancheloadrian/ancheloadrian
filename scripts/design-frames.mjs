// npm run design:frames — captures the reference frames in design/frames/ from a
// running server (npm run dev, or npm run build && npm run start for exact prod output).
//
//   node scripts/design-frames.mjs                 all frames
//   node scripts/design-frames.mjs landing design  only frames whose name contains a word
//
// Frames are named <viewport>-<nn>-<state>.png. After any visible change, recapture
// the affected frames and commit them with the code (see CLAUDE.md, design sync).
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { ROOT, baseUrl, ensureServer, hideDevOverlay, launch } from "./lib/browser.mjs";

/** Where to stand for each state. at: "top" | "h:<fraction of the landing screen>" |
    "seg:<segment>:<fraction>" | "#<section id>" | "up:#<section id>" (arrive by scrolling
    up, which brings the section bar) | "open:<address>" (click the link to it on the page) |
    "page:<address>" (go straight there). `past` scrolls that much further, as a fraction of the
    screen. */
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
  { id: "laptop-short", width: 1366, height: 657, mobile: false, states: ["landing", "workspace-greet", "chapter-frontend"] },
  { id: "tablet", width: 768, height: 1024, mobile: true, states: ["landing", "chapter-delivery"] },
  { id: "phone-short", width: 375, height: 553, mobile: true, states: ["landing", "chapter-backend"] },
  { id: "phone-landscape", width: 844, height: 390, mobile: true, states: ["landing", "chapter-design"] },
  { id: "desktop-nowebgl", width: 1440, height: 900, mobile: false, webgl: false, states: ["landing", "chapter-design"] },
  { id: "desktop-reduced", width: 1440, height: 900, mobile: false, reduced: true, states: ["landing", "chapter-frontend"] },
];

const filter = process.argv.slice(2);
const wanted = (name) => filter.length === 0 || filter.some((f) => name.includes(f));
const base = baseUrl();
await ensureServer(base);
const out = join(ROOT, "design", "frames");
mkdirSync(out, { recursive: true });

async function shoot(vp, states) {
  const browser = await launch({ webgl: vp.webgl !== false });
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    isMobile: vp.mobile,
    hasTouch: vp.mobile,
    reducedMotion: vp.reduced ? "reduce" : "no-preference",
  });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date("2026-01-01T04:11:00Z")); // 09:41 in Colombo: About shows the local time
  const problems = [];
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  for (const s of states) {
    const file = `${vp.id}-${s.n}-${s.name}.png`;
    if (!wanted(file)) continue;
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
    // 256 colours are plenty for reference and keep the repository small
    await sharp(await page.screenshot()).png({ palette: true, quality: 95, effort: 8 }).toFile(join(out, file));
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (sideways > 0) problems.push(`${file}: the page is ${sideways}px wider than the viewport (sideways scroll)`);
    console.log(`design/frames/${file}`);
  }
  if (problems.length) console.warn(`${vp.id}:`, [...new Set(problems)].join("\n  "));
  await browser.close();
}

for (const vp of VIEWPORTS) await shoot(vp, STATES);
for (const v of VARIANTS) await shoot(v, STATES.filter((s) => v.states.includes(s.name)));
