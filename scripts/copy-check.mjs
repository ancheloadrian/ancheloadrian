#!/usr/bin/env node
// npm run copy — reads every word a visitor, a screen reader or a search engine gets from the
// running site (text, alt texts, labels, meta tags, structured data, on the home page, on every case
// study's page and on the keyboard page with its seven sections) and checks it against the rules in
// docs/content.md (punctuation, nothing in the first person, nothing about AI), then the basics of SEO,
// page by page. What the keyboard page only says during a game is read from src/keyboard/words.ts.
//   node scripts/copy-check.mjs          problems only
//   node scripts/copy-check.mjs --all    every string as well, to proofread in one go
// Needs a server (npm run dev, or npm run build && npm start). Exits 1 if anything is wrong.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { ROOT, baseUrl, ensureServer, launch } from "./lib/browser.mjs";

/** What the copy never uses. Code is the exception: it sits in <pre> or <code>. */
const RULES = [
  [/:/, "colon"],
  [/[\u2012-\u2015\u2212]/, "long dash"],
  [/--/, "double hyphen"],
  [/ - /, "hyphen used as a dash"],
  [/ {2,}/, "double space"],
  [/\s[,.;!?](\s|$)/, "space before punctuation"],
  [/\b(\w+) \1\b/i, "repeated word"],
  // the site speaks about Adrian: with Thock beside the words, "I" would be Thock
  [/\b(I|I[’'](m|ve|d|ll)|me|my|mine|myself|we|we[’'](re|ve|d|ll)|us|our|ours|ourselves|let[’']s)\b/i, "first person"],
  [/\b(AI|artificial intelligence|Claude|Codex|Copilot|ChatGPT|Midjourney|prompts?)\b/i, "mentions AI"],
];
const TITLE_MAX = 60, DESCRIPTION = [110, 160]; // characters shown in search results, about

const base = baseUrl();
await ensureServer(base);
const browser = await launch({ webgl: false });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

/** Every string on the page as it stands, with where it is. */
const read = () => page.evaluate(() => {
  const out = [];
  const where = (el) => (el.closest("section, header, footer, [role=dialog]")?.id || el.closest("section, header, footer, [role=dialog]")?.className || "page").toString().split(" ")[0];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
  for (let el = walk.currentNode; el; el = walk.nextNode()) {
    if (el.closest("script, style, pre, code, nextjs-portal, next-route-announcer")) continue;
    // a sentence is often split over several nodes (<mark>, <b>): read the innermost block whole
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    const inline = ["MARK", "B", "EM", "STRONG", "A", "TIME"].includes(el.tagName) && el.parentElement && [...el.parentElement.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (own && !inline) out.push([where(el), "text", el.textContent.replace(/[\n\t]+/g, " ").trim()]);
    for (const a of ["alt", "aria-label", "aria-valuetext", "title", "placeholder"]) if (el.getAttribute(a)?.trim()) out.push([where(el), a, el.getAttribute(a)]);
  }
  return out;
});

const strings = [], problems = [];
const add = (list) => { for (const s of list) if (!strings.some((x) => x[1] === s[1] && x[2] === s[2])) strings.push(s); };
/** The words inside the structured data; its keys and web addresses are not copy. */
const words = (v) => (typeof v === "string" ? (/^(https?:|mailto:|tel:|\/)/.test(v) ? [] : [v]) : v && typeof v === "object" ? Object.entries(v).filter(([k]) => !k.startsWith("@")).flatMap(([, x]) => words(x)) : []);

/** Reads one page into `strings` and checks what search engines get from it. */
async function visit(path) {
  await page.goto(`${base}${path}`, { waitUntil: "load" });
  await page.waitForTimeout(400); // the clock in About is filled in by the browser
  add(await read());
  const seo = await page.evaluate(() => {
    const meta = (k) => document.querySelector(`meta[name="${k}"], meta[property="${k}"]`)?.getAttribute("content") ?? "";
    return {
      title: document.title, description: meta("description"), ogTitle: meta("og:title"), ogDescription: meta("og:description"), ogImage: meta("og:image"), ogImageAlt: meta("og:image:alt"),
      lang: document.documentElement.lang, canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "",
      structured: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent),
      noAlt: [...document.images].filter((i) => !i.hasAttribute("alt")).map((i) => i.src),
      heads: [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((h) => [Number(h.tagName[1]), h.textContent.replace(/\s+/g, " ").trim()]),
    };
  });
  const wrong = (what) => problems.push(`${what}  (${path})`);
  for (const [k, v] of [["title", seo.title], ["description", seo.description], ["og:title", seo.ogTitle], ["og:description", seo.ogDescription], ["og:image:alt", seo.ogImageAlt]]) if (v) add([["head", k, v]]);
  for (const s of seo.structured) {
    try {
      add(words(JSON.parse(s)).map((w) => ["head", "structured data", w]));
    } catch {
      wrong("structured data is not valid JSON");
    }
  }
  if (!seo.title || seo.title.length > TITLE_MAX) wrong(`title is ${seo.title.length} characters, it should be 1 to ${TITLE_MAX}`);
  if (seo.description.length < DESCRIPTION[0] || seo.description.length > DESCRIPTION[1]) wrong(`description is ${seo.description.length} characters, outside ${DESCRIPTION.join(" to ")}`);
  if (seo.heads.filter(([l]) => l === 1).length !== 1) wrong("there should be exactly one h1");
  seo.heads.forEach(([l, t], i) => { if (i && l > seo.heads[i - 1][0] + 1) wrong(`heading level skips from h${seo.heads[i - 1][0]} to h${l} at "${t}"`); });
  if (!seo.lang) wrong("the html element has no lang");
  if (!seo.structured.length) wrong("no structured data (application/ld+json)");
  if (!/^https:\/\//.test(seo.canonical) || new URL(seo.canonical).pathname !== path) wrong(`canonical link is "${seo.canonical}"`);
  if (!seo.ogImage) wrong("no share image (og:image)");
  for (const src of seo.noAlt) wrong(`image without an alt attribute: ${src}`);
  return { path, ...seo };
}

const home = await visit("/");
const cases = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="/work/"]')].map((a) => a.getAttribute("href")))]);
const pages = [home];
for (const path of cases) pages.push(await visit(path));

// the keyboard page: a menu here, because this browser has no WebGL, and each section at its own address
const game = "/keyboard", names = (list) => list.map(([at, ...rest]) => [`${game} ${at}`, ...rest]);
pages.push(await visit(game));
const sections = await page.evaluate(() => document.querySelectorAll(".kb-dock button").length);
for (let i = 0; i < sections; i++) {
  await page.locator(".kb-dock button").nth(i).click();
  await page.locator(".kb-panel h1").waitFor();
  await page.waitForTimeout(300);
  add(names(await read()));
  await page.keyboard.press("Escape");
  await page.locator(".kb-panel").waitFor({ state: "detached" });
}
if (sections !== 7) problems.push(`${game} has ${sections} sections to open, it should have 7`);
await browser.close();
(function words(node) {
  const text = ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node) ? node.text : "";
  if (text.trim() && !ts.isImportDeclaration(node.parent)) add([["words.ts", "in the code", text]]);
  ts.forEachChild(node, words);
})(ts.createSourceFile("words.ts", readFileSync(join(ROOT, "src", "keyboard", "words.ts"), "utf8"), ts.ScriptTarget.Latest, true));

for (const key of ["title", "description"]) if (new Set(pages.map((p) => p[key])).size < pages.length) problems.push(`two pages share a ${key}`);
const files = {};
for (const f of ["robots.txt", "sitemap.xml"]) {
  const r = await fetch(`${base}/${f}`);
  files[f] = await r.text();
  if (r.status !== 200) problems.push(`/${f} answers ${r.status}`);
}
for (const p of pages) if (!files["sitemap.xml"].includes(`<loc>${p.canonical}</loc>`)) problems.push(`/sitemap.xml has no entry for ${p.canonical || p.path}`);

for (const [at, kind, s] of strings) for (const [re, name] of RULES) if (re.test(s)) problems.push(`${name.padEnd(24)} ${at} (${kind})  ${s.length > 150 ? `…${s.slice(Math.max(0, s.search(re) - 60), s.search(re) + 80)}…` : s}`);

if (process.argv.includes("--all")) for (const [at, kind, s] of strings) console.log(`[${at}] ${kind === "text" ? "" : `(${kind}) `}${s}`);
console.log(`\n${strings.length} strings read on ${pages.length} pages.`);
for (const p of pages) console.log(`\n${p.canonical}\n  Title        ${p.title.length}  ${p.title}\n  Description  ${p.description.length}  ${p.description}\n  Headings     ${p.heads.map(([l, t]) => `h${l} ${t}`).join(" | ")}`);
console.log(problems.length ? `\n${problems.length} problems\n- ${problems.join("\n- ")}` : "\nNo problems.");
process.exit(problems.length ? 1 : 0);
