/**
 * Renders public/images/portrait.webp from the live scene, so the static
 * portrait (shown while the 3D scene loads, and with reduced motion) matches
 * the first frame of the scene exactly. Run it after replacing the avatar or
 * changing the lights.
 *
 *   npm run build && npm run start        # in one terminal
 *   npm i --no-save playwright sharp      # once
 *   node scripts/render-posters.mjs http://localhost:3000
 *
 * It opens /poster (a page that renders only the portrait, not linked from
 * the site) at the poster's size and saves the canvas with its transparency.
 */
import { fileURLToPath } from "node:url";
import path from "node:path";

const base = process.argv[2] ?? "http://localhost:3000";
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out = path.join(root, "public", "images", "portrait.webp");

let chromium;
let sharp;
try {
  ({ chromium } = await import("playwright"));
  sharp = (await import("sharp")).default;
} catch {
  console.error("Needs playwright and sharp: npm i --no-save playwright sharp");
  process.exit(1);
}

const browser = await chromium.launch({
  // Software WebGL works everywhere, including CI.
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
});
const page = await browser.newPage({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 1 });
await page.goto(`${base}/poster`, { waitUntil: "networkidle" });
await page.waitForFunction(() => document.documentElement.hasAttribute("data-poster-ready"), null, { timeout: 120_000 });
await page.waitForTimeout(300);
const png = await page.screenshot({ omitBackground: true });
await browser.close();

const info = await sharp(png).webp({ quality: 86, alphaQuality: 90, effort: 5 }).toFile(out);
console.log(`Saved ${path.relative(root, out)} (${info.width}×${info.height}, ${Math.round(info.size / 1024)} KB)`);
