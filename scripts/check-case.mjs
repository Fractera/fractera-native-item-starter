// Checks letter case in import paths (npm run check:case).
// An import `@/lib/Showcase` for a file `showcase.ts` works on Windows and macOS, and fails on Linux.
// For .ts/.tsx TypeScript already catches it (TS1261/TS1149). `tsconfig.json` leaves out .mjs/.cjs (49 files), where it fails only at runtime.
// The true case comes from the git index (`git ls-files`): the Windows file system says "exists" for any case.
// ⚠ `core.ignorecase` = true: git misses a case-only rename. Fix the import, or run: git mv Foo.ts tmp-foo.ts && git mv tmp-foo.ts foo.ts
// Not seen, by design: paths in template strings, generated files (not in the index before the build), code in `.claude/`.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const errors = [];

// The true names: the git index.
let tracked = [];
try {
  tracked = execFileSync("git", ["-C", ROOT, "ls-files"], { encoding: "utf8", maxBuffer: 64e6 })
    .split("\n").map((s) => s.trim()).filter(Boolean);
} catch {
  console.log("  ERROR: git is not available, so there is no source for the true case of file names");
  console.log("\n===CASE_FAILED=== errors: 1");
  process.exit(1);
}
if (!tracked.length) {
  console.log("  ERROR: the git index is empty, there is nothing to check");
  console.log("\n===CASE_FAILED=== errors: 1");
  process.exit(1);
}

const exact = new Set(tracked);
const lower = new Map();
for (const f of tracked) {
  const k = f.toLowerCase();
  if (!lower.has(k)) lower.set(k, f);
}

// The same extensions the bundler tries.
const EXT = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json", ".css",
             "/index.ts", "/index.tsx", "/index.js", "/index.jsx", "/index.mjs", "/index.cjs"];

// First the exact case, then any case. A path found only the second way works here and breaks on Linux.
function resolve(target) {
  for (const e of EXT) {
    const cand = path.posix.normalize(target + e);
    if (exact.has(cand)) return { hit: "exact" };
  }
  for (const e of EXT) {
    const cand = path.posix.normalize(target + e);
    const canon = lower.get(cand.toLowerCase());
    if (canon) return { hit: "case", asked: cand, canon };
  }
  return { hit: "none" };
}

const SOURCES = tracked.filter(
  (f) => /\.(ts|tsx|mjs|cjs|js|jsx)$/.test(f) && !f.startsWith(".claude/"),
);

const SPEC =
  /(?:import|export)[\s\S]{0,200}?from\s*["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)|require\s*\(\s*["']([^"']+)["']\s*\)/g;

let checked = 0;
for (const rel of SOURCES) {
  let text;
  try { text = fs.readFileSync(path.join(ROOT, rel), "utf8"); } catch { continue; }
  const dir = path.posix.dirname(rel);
  SPEC.lastIndex = 0;
  let m;
  while ((m = SPEC.exec(text))) {
    const spec = m[1] || m[2] || m[3];
    if (!spec || spec.includes("${")) continue;      // a template string is not our case
    let target;
    if (spec.startsWith("./") || spec.startsWith("../")) target = path.posix.normalize(path.posix.join(dir, spec));
    else if (spec.startsWith("@/")) target = spec.slice(2);
    else continue;                                    // a package from node_modules
    checked++;
    const r = resolve(target);
    if (r.hit !== "case") continue;
    const line = text.slice(0, m.index).split("\n").length;
    errors.push(`${rel}:${line}: import "${spec}": it asks for ${r.asked}, git has ${r.canon}; on Linux this is "module not found"`);
  }
}

console.log(`imports of own files checked: ${checked}, in files: ${SOURCES.length}`);
for (const e of errors) console.log(`  ERROR: ${e}`);

if (errors.length) {
  console.log("\n  Fix it by editing the IMPORT. If you rename the file, do it only in two moves:");
  console.log("  git mv Foo.ts tmp-foo.ts && git mv tmp-foo.ts foo.ts   (core.ignorecase=true swallows a single move)");
  console.log(`\n===CASE_FAILED=== errors: ${errors.length}`);
  process.exit(1);
}
console.log("\n===CASE_OK=== no errors");
