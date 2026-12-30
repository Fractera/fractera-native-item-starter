// Guard of the development documents. Run: npm run check:dev-docs (also in prebuild).
// Each entry of `own/development/` is named in its README, as a document nobody lists is never opened. A folder is one entry, dot files are skipped.
// English only, as search is literal and one Russian word has six case forms. Cyrillic is allowed only inside quotes «…», "…", “…”.
// The language is checked in `own/development/**/*.md`, `CLAUDE.md` and `.claude/modes/build.md`.
// Not seen: another language in Latin script, and quoted Russian used instead of an English sentence.

import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DOCS = path.join(ROOT, "own/development");
const problems = [];

if (!fs.existsSync(DOCS)) {
  console.error("check:dev-docs — own/development/ is missing");
  process.exit(1);
}

// Rule 1: every entry is listed in README.md.
const readme = fs.existsSync(path.join(DOCS, "README.md")) ? fs.readFileSync(path.join(DOCS, "README.md"), "utf8") : null;
if (readme === null) problems.push("own/development/README.md is missing");
else {
  for (const entry of fs.readdirSync(DOCS, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "README.md") continue;
    const name = entry.isDirectory() ? `${entry.name}/` : entry.name;
    if (!readme.includes("`" + name + "`")) problems.push(`own/development/${name} is not listed in own/development/README.md`);
  }
}

// Rule 3: each document of the required set exists from the element's birth.
// Without this check a document can vanish silently: the core's menu shows only existing files, and every other check stays green.
const REQUIRED = [
  "current-step.md", "steps-new/", "steps-done/", "pre-steps/", "glossary.md", "anti-patterns.md", "backlog.md", "cancelled.md",
  "reports/", "proofs/", "owner-decisions-on-skill-changes.md",
];
for (const name of REQUIRED) {
  if (!fs.existsSync(path.join(DOCS, name))) problems.push(`own/development/${name} is required and missing (README, «Every document below exists from the element's birth»)`);
}

// Rule 2: no Cyrillic outside quotes.
const CYRILLIC = /[\u0400-\u04FF]/;
const QUOTED = /«[^»]*»|"[^"]*"|“[^”]*”/g;
const files = [path.join(ROOT, "CLAUDE.md"), path.join(ROOT, ".claude", "modes", "build.md")];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".md")) files.push(p);
  }
};
walk(DOCS);
// A «…» or “…” quote may span lines, so it is lifted from the whole text first, keeping the line breaks, and then each line is read.
// ✗ When read only line by line, a quote wrapped over two lines in CLAUDE.md failed on every line of the quote.
const QUOTED_ML = /«[^»]*»|“[^”]*”/g;
for (const file of files) {
  if (!fs.existsSync(file)) continue;
  const raw = fs.readFileSync(file, "utf8");
  const orig = raw.split(/\r?\n/);
  raw.replace(QUOTED_ML, (m) => m.replace(/[^\n]/g, " ")).split(/\r?\n/).forEach((line, i) => {
    if (CYRILLIC.test(line.replace(QUOTED, ""))) {
      problems.push(`${path.relative(ROOT, file).replaceAll("\\", "/")}:${i + 1} — Cyrillic outside quotes: ${orig[i].trim().slice(0, 80)}`);
    }
  });
}

if (problems.length) {
  console.error(`check:dev-docs — ${problems.length} problem(s):`);
  for (const p of problems) console.error("  " + p);
  process.exit(1);
}
console.log(`check:dev-docs — ok (${files.length} files, README lists every entry)`);
