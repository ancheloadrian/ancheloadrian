// npm run design:thock / design:props — screenshots a model sheet (dev-only pages
// /dev/thock and /dev/props, rendered from the live scene code) into design/.
// Needs `npm run dev` running.
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { ROOT, baseUrl, ensureServer, hideDevOverlay, launch, waitReady } from "./lib/browser.mjs";

const SHEETS = {
  thock: "design/characters/thock-sheet.png",
  props: "design/3d/props-sheet.png",
};
const name = process.argv[2];
if (!SHEETS[name]) {
  console.error(`Which sheet? ${Object.keys(SHEETS).join(" or ")}`);
  process.exit(1);
}

const url = `${baseUrl()}/dev/${name}`;
await ensureServer(url, `npm run dev — /dev/${name} exists only in development`);
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on("pageerror", (e) => console.error("pageerror:", e.message));
await page.goto(url);
await hideDevOverlay(page);
await waitReady(page);
const out = join(ROOT, SHEETS[name]);
mkdirSync(dirname(out), { recursive: true });
await page.locator("#sheet").screenshot({ path: out });
await browser.close();
console.log(SHEETS[name]);
