#!/usr/bin/env node
// Claude Code SessionStart hook (.claude/settings.json). Records where this session
// started (git HEAD) so the Stop hook can tell what the session changed, and puts a
// one-line reminder of the house rules into Claude's context.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..", "..");
let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8") || "{}");
} catch {
  /* no input */
}
const git = (...args) => {
  try {
    return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
};
const head = git("rev-parse", "HEAD");
if (input.session_id && head) {
  const dir = join(ROOT, ".claude", "sessions");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${input.session_id}.json`);
  try {
    readFileSync(file); // resumed session: keep the original base
  } catch {
    writeFileSync(file, JSON.stringify({ head, startedAt: new Date().toISOString() }) + "\n");
  }
}
let version = "?";
try {
  version = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version;
} catch {
  /* ignore */
}
console.log(
  `Project version ${version} (docs/VERSIONS.md). House rules for this session: every change gets a version entry in docs/VERSIONS.md and a matching package.json bump (version-log skill); every visible frontend change is mirrored in design/ (design-sync skill).`,
);
