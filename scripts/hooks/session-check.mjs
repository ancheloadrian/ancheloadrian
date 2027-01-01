#!/usr/bin/env node
// Claude Code Stop hook (.claude/settings.json). Before Claude finishes, checks that
// what this session changed is recorded:
//   1. any change → a new entry at the top of docs/VERSIONS.md, and package.json's
//      version equal to that entry's version;
//   2. a visible frontend change → design/ updated too, or the entry says
//      "Design files: No visual change — <why>";
//   3. design/tokens.json and the generated token files agree.
// Exit 2 sends the reasons back to Claude to fix; it blocks once per stop, never twice.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..", "..");
let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8") || "{}");
} catch {
  /* no input */
}
if (input.stop_hook_active) process.exit(0); // already sent back once: don't loop

const git = (...args) => {
  try {
    return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null;
  }
};
if (git("rev-parse", "--is-inside-work-tree") === null) process.exit(0); // not a git repo: nothing to compare

let base = "HEAD";
const rec = input.session_id ? join(ROOT, ".claude", "sessions", `${input.session_id}.json`) : null;
if (rec && existsSync(rec)) {
  try {
    base = JSON.parse(readFileSync(rec, "utf8")).head || "HEAD";
  } catch {
    /* keep HEAD */
  }
}
const lines = (s) => (s ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
const changed = [...new Set([...lines(git("diff", "--name-only", base)), ...lines(git("ls-files", "--others", "--exclude-standard"))])]
  .filter((f) => !f.startsWith(".claude/sessions/") && f !== "AGENTS.md"); // AGENTS.md is rewritten by `next dev`
if (changed.length === 0) process.exit(0);

const VERSIONS = "docs/VERSIONS.md";
const problems = [];
const others = changed.filter((f) => f !== VERSIONS);
const frontend = changed.filter((f) => /^(src\/(app|ui|screens|scene|keyboard)\/|src\/(content|timeline)\.ts$|public\/(posters|video|keyboard)\/|design\/tokens\.json$)/.test(f) && !f.includes("/dev/"));
const designTouched = changed.some((f) => f.startsWith("design/") && f !== "design/tokens.json") || changed.includes("design/tokens.json");

// the newest entry: first "## x.y.z" heading outside code fences, up to the next one
let entry = "", entryVersion = null;
if (existsSync(join(ROOT, VERSIONS))) {
  let fenced = false, inEntry = false;
  for (const l of readFileSync(join(ROOT, VERSIONS), "utf8").split("\n")) {
    if (/^```/.test(l)) fenced = !fenced;
    const h = !fenced && /^## v?(\d+\.\d+\.\d+)\b/.exec(l);
    if (h) {
      if (inEntry) break;
      inEntry = true;
      entryVersion = h[1];
    }
    if (inEntry) entry += l + "\n";
  }
}

if (others.length && !changed.includes(VERSIONS)) {
  problems.push(
    `This session changed ${others.length} file(s) (${others.slice(0, 6).join(", ")}${others.length > 6 ? ", …" : ""}) but docs/VERSIONS.md has no new entry. Add one at the top using the version-log skill (.claude/skills/version-log/SKILL.md) and bump package.json to the same version.`,
  );
}
if (changed.includes(VERSIONS)) {
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version;
  if (!entryVersion) problems.push(`docs/VERSIONS.md: the newest entry must start with a "## x.y.z — YYYY-MM-DD · Title" heading.`);
  else if (entryVersion !== pkg) problems.push(`package.json version is ${pkg} but the newest docs/VERSIONS.md entry is ${entryVersion}. Make them match.`);
}
if (frontend.length && !designTouched && !/design files?\**:?\**\s*no visual change/i.test(entry)) {
  problems.push(
    `Frontend files changed (${frontend.slice(0, 6).join(", ")}${frontend.length > 6 ? ", …" : ""}) but nothing in design/ was updated. Follow the design-sync skill (.claude/skills/design-sync/SKILL.md): update the affected specs, tokens and frames. If nothing visible changed, say so in the version entry: "Design files: No visual change — <why>".`,
  );
}
if (changed.some((f) => f === "design/tokens.json" || f === "src/app/tokens.css" || f === "src/generated/tokens.ts")) {
  try {
    execFileSync("node", [join(ROOT, "scripts", "tokens.mjs"), "--check"], { cwd: ROOT, stdio: ["ignore", "ignore", "pipe"] });
  } catch {
    problems.push("design/tokens.json and the generated token files disagree. Run npm run tokens (never edit src/app/tokens.css or src/generated/tokens.ts by hand).");
  }
}

if (problems.length) {
  console.error(`Before finishing:\n- ${problems.join("\n- ")}`);
  process.exit(2);
}
process.exit(0);
