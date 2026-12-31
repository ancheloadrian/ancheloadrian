// Shared helpers for the Playwright scripts (posters, Thock sheet, design frames).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** The running Next.js server: BASE_URL, else the dev server's lock file, else :3000. */
export function baseUrl() {
  if (process.env.BASE_URL) return process.env.BASE_URL.replace(/\/$/, "");
  const lock = join(ROOT, ".next", "dev", "lock");
  if (existsSync(lock)) {
    try {
      const { appUrl } = JSON.parse(readFileSync(lock, "utf8"));
      if (appUrl) return appUrl.replace(/\/$/, "");
    } catch {
      /* fall through */
    }
  }
  return "http://localhost:3000";
}

export async function ensureServer(url, hint = "npm run dev") {
  try {
    const r = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15_000) });
    if (r.status < 500) return;
  } catch {
    /* fall through */
  }
  console.error(`No server answered at ${url}.\nStart one first (${hint}) or set BASE_URL.`);
  process.exit(1);
}

/** Chromium with software WebGL, so the 3D renders the same headless on any machine. GPU=1 draws it
    on this machine's graphics card instead: many times faster, edges may differ by a hair.
    CHROME_PATH points at a system Chrome instead of Playwright's own Chromium. */
export async function launch({ webgl = true } = {}) {
  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    console.error("Playwright is missing: npm install, then npx playwright install chromium");
    process.exit(1);
  }
  const software = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
  const card = ["--enable-gpu", "--ignore-gpu-blocklist", ...(process.platform === "darwin" ? ["--use-angle=metal"] : [])];
  const args = !webgl ? ["--disable-webgl", "--disable-3d-apis"] : process.env.GPU ? card : software;
  try {
    return await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args });
  } catch (e) {
    console.error(String(e?.message ?? e).split("\n")[0]);
    console.error("If the browser is missing: npx playwright install chromium (or set CHROME_PATH).");
    process.exit(1);
  }
}

/** Hide the Next.js dev overlay (badge, issues) so captures from `next dev` are clean. */
export async function hideDevOverlay(page) {
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" }).catch(() => {});
}

/** Wait until the page says it's done (document.title "ready" or "error: …"). */
export async function waitReady(page, timeout = 180_000) {
  await page.waitForFunction(() => document.title === "ready" || document.title.startsWith("error"), null, { timeout });
  const t = await page.title();
  if (t.startsWith("error")) throw new Error(t);
}
