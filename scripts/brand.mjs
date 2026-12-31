// npm run brand — makes the pictures the site shows outside its own page from the
// dev-only page /dev/brand: the share card and the icons. Next.js links them by
// file name (docs: app/api-reference/file-conventions/metadata).
//   src/app/opengraph-image.png  1200×630
//   src/app/icon.png             96×96
//   src/app/apple-icon.png       180×180
//   src/app/favicon.ico          16, 32 and 48
// Needs `npm run dev` running. Run it after a change to Thock's poster, the
// headline, the tagline or the colours.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { ROOT, baseUrl, ensureServer, hideDevOverlay, launch, waitReady } from "./lib/browser.mjs";

const base = baseUrl();
await ensureServer(`${base}/dev/brand`, "npm run dev — /dev/brand exists only in development");
const browser = await launch({ webgl: false });
const page = await browser.newPage({ viewport: { width: 1300, height: 1300 }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.error("pageerror:", e.message));
await page.goto(`${base}/dev/brand`);
await hideDevOverlay(page);
await waitReady(page);
const og = await page.locator("#og").screenshot();
const icon = await page.locator("#icon").screenshot();
await browser.close();

const app = (name) => join(ROOT, "src", "app", name);
const report = (name, m) => console.log(`src/app/${name}  ${m.width}×${m.height}  ${(m.size / 1024).toFixed(1)} KB`);
report("opengraph-image.png", await sharp(og).png({ palette: true, quality: 92, effort: 10 }).toFile(app("opengraph-image.png")));
report("icon.png", await sharp(icon).resize(96, 96).png({ effort: 10 }).toFile(app("icon.png")));
report("apple-icon.png", await sharp(icon).resize(180, 180).png({ effort: 10 }).toFile(app("apple-icon.png")));

// An .ico is a small directory of images; PNG entries are fine in every current browser.
// Next.js reads the file at build time and only accepts entries with an alpha channel.
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => sharp(icon).resize(s, s).ensureAlpha().png().toBuffer()));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2); // type: icon
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((s, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(s, at);
  head.writeUInt8(s, at + 1);
  head.writeUInt16LE(1, at + 4); // colour planes
  head.writeUInt16LE(32, at + 6); // bits per pixel
  head.writeUInt32LE(pngs[i].length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += pngs[i].length;
});
const ico = Buffer.concat([head, ...pngs]);
writeFileSync(app("favicon.ico"), ico);
console.log(`src/app/favicon.ico  ${sizes.join("/")}  ${(ico.length / 1024).toFixed(1)} KB`);
