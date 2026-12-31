// npm run posters — renders the poster stills from the live scene code (dev-only
// page /dev/posters) and saves them where the page expects them:
//   public/posters/{thock,clapper,cursor,work,obj-*,image-*,model-*}.webp
//   src/generated/poster-work-quad.json  (the laptop screen's corners in work.webp)
// Needs `npm run dev` running. Run it after any change to Thock, the props, the
// laptop, the lighting or the hero/workspace poses, then update design/ frames.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { ROOT, baseUrl, ensureServer, launch, waitReady } from "./lib/browser.mjs";

const base = baseUrl();
await ensureServer(`${base}/dev/posters`, "npm run dev — /dev/posters exists only in development");
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
page.on("pageerror", (e) => console.error("pageerror:", e.message));
await page.goto(`${base}/dev/posters`);
await waitReady(page);
const { images, quad, info } = await page.evaluate(() => window.__posters);
await browser.close();

const dir = join(ROOT, "public", "posters");
mkdirSync(dir, { recursive: true });
for (const [name, url] of Object.entries(images)) {
  const png = Buffer.from(url.split(",", 2)[1], "base64");
  const file = join(dir, `${name}.webp`);
  // the pictures to compare are four times the size of the others: a little lower keeps them under 60 KB
  const meta = await sharp(png).webp({ quality: /^(image|model)-/.test(name) ? 80 : 88, effort: 6 }).toFile(file);
  console.log(`public/posters/${name}.webp  ${meta.width}×${meta.height}  ${(meta.size / 1024).toFixed(1)} KB`);
}
writeFileSync(join(ROOT, "src", "generated", "poster-work-quad.json"), JSON.stringify({ quad }, null, 2) + "\n");
console.log("src/generated/poster-work-quad.json", JSON.stringify(info));
