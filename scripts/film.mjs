// npm run film — renders the demo film of the Visuals section (src/film.ts, dev-only page
// /dev/film) frame by frame and saves:
//   public/video/demo.mp4            1280×720, 30 fps, H.264, no sound
//   public/video/demo-poster.webp    the frame shown before it plays (video.film.posterAt)
//   public/video/demo-<shot>.webp    one small frame per shot, for the timeline
// Needs `npm run dev` running and ffmpeg on the PATH (https://ffmpeg.org). Run it after a
// change to src/film.ts, to video.film in src/content.ts, or to Thock.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { ROOT, baseUrl, ensureServer, hideDevOverlay, launch, waitReady } from "./lib/browser.mjs";

const url = `${baseUrl()}/dev/film?step`;
await ensureServer(url, "npm run dev — /dev/film exists only in development");
const dir = join(ROOT, "public", "video");
mkdirSync(dir, { recursive: true });

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.error("pageerror:", e.message));
await page.goto(url);
await hideDevOverlay(page);
await waitReady(page);
const { fps, length, stills } = await page.evaluate(() => ({ fps: window.__film.fps, length: window.__film.length, stills: window.__film.stills }));

const mp4 = join(dir, "demo.mp4");
const ff = spawn("ffmpeg", [
  "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "png", "-i", "-",
  "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
  // level 3.1 plays on any phone; a key frame every second keeps dragging the playhead quick
  "-c:v", "libx264", "-profile:v", "high", "-level:v", "3.1", "-preset", "veryslow", "-crf", "29", "-g", String(fps),
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", "-an", mp4,
], { stdio: ["pipe", "inherit", "inherit"] });
const done = new Promise((ok, fail) => {
  ff.on("error", () => fail(new Error("ffmpeg didn't start. Install it (https://ffmpeg.org) and try again.")));
  ff.on("close", (code) => (code === 0 ? ok() : fail(new Error(`ffmpeg stopped with code ${code}`))));
});
done.catch(() => {}); // reported below

const film = page.locator("#film");
const frames = Math.round(length * fps);
for (let i = 0; i < frames && ff.exitCode === null; i++) {
  await page.evaluate((n) => window.__film.step(n), i);
  const png = await film.screenshot();
  if (!ff.stdin.write(png)) await new Promise((next) => ff.stdin.once("drain", next));
  for (const still of stills.filter((s) => Math.round(s.at * fps) === i)) {
    const file = join(dir, `demo-${still.name}.webp`);
    await page.evaluate((on) => window.__film.titles(on), still.titles);
    const picture = still.titles ? png : await film.screenshot();
    await page.evaluate(() => window.__film.titles(true));
    const m = await sharp(picture).resize(still.width).webp({ quality: still.width > 600 ? 84 : 78, effort: 6 }).toFile(file);
    console.log(`public/video/demo-${still.name}.webp  ${m.width}×${m.height}  ${(m.size / 1024).toFixed(1)} KB`);
  }
}
ff.stdin.end();
await browser.close();
try {
  await done;
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
console.log(`public/video/demo.mp4  ${length} s  ${(statSync(mp4).size / 1024).toFixed(0)} KB`);
