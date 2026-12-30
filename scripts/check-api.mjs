#!/usr/bin/env node
// check:api: each route has a NAME to find it by. Among a hundred routes, an address like `tap` or `me` does not say which one is needed.
// The name lives in the file's header, not in the URL. The URL is a public contract: browsers, logs, integrations and bookmarks use it.
// Renaming a URL silently breaks them: the 404 reaches someone other than the one who renamed. The name in the header changes freely.
// It is a build check, not a request in a document: a rule that fails nothing is followed only now and then.
// The name is 6–12 words.

import { readFile, readdir } from "node:fs/promises"
import { join } from "node:path"

const ROOT = process.cwd()
const API_DIR = join(ROOT, "app", "api")
const MIN = 6
const MAX = 12

// A line like: `// @api record every mood button press with its amount and second`
const TAG = /^\s*\/\/\s*@api\s+(.+)$/m

async function routeFiles(dir, out = []) {
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return out
  }
  for (const e of entries) {
    const full = join(dir, e.name)
    if (e.isDirectory()) await routeFiles(full, out)
    else if (e.name === "route.ts" || e.name === "route.tsx") out.push(full)
  }
  return out
}

/** File path → the route's address as the browser sees it. */
export function routeUrl(file) {
  return "/" + file
    .slice(ROOT.length + 1)
    .replace(/\\/g, "/")
    .replace(/^app\//, "")
    .replace(/\/route\.tsx?$/, "")
}

export async function collectRoutes() {
  const files = await routeFiles(API_DIR)
  const rows = []
  for (const file of files.sort()) {
    const src = await readFile(file, "utf-8")
    const m = TAG.exec(src)
    const name = m ? m[1].trim() : ""
    const words = name ? name.split(/\s+/).filter(Boolean).length : 0
    // The methods a route exports are part of its contract and stand next to its name: one file may both write and read.
    const methods = ["GET", "POST", "PUT", "PATCH", "DELETE"]
      .filter((verb) => new RegExp(`export\\s+(async\\s+)?function\\s+${verb}\\b`).test(src))
    rows.push({ file, url: routeUrl(file), name, words, methods })
  }
  return rows
}

async function main() {
  const rows = await collectRoutes()
  const problems = []

  for (const r of rows) {
    if (!r.name) {
      problems.push(`${r.url}: no \`// @api …\` line (${MIN}-${MAX} words, in English, verb first)`)
      continue
    }
    if (r.words < MIN || r.words > MAX) {
      problems.push(`${r.url}: the name has ${r.words} words, it needs ${MIN}-${MAX}: "${r.name}"`)
    }
  }

  if (!rows.length) {
    console.log("===API_OK=== no routes")
    return
  }
  if (problems.length) {
    console.error(`Routes: ${rows.length}. With no name or a wrong name: ${problems.length}\n`)
    for (const p of problems) console.error("  " + p)
    console.error(
      "\nThe name of a route is how people find it in a project with a hundred routes."
      + "\nExample: // @api record every mood button press with its amount and second"
      + "\n===API_FAILED===",
    )
    process.exit(1)
  }
  console.log(`===API_OK=== routes: ${rows.length}, each has a name of ${MIN}-${MAX} words`)
}

// Both a module and a command: `collectRoutes` can be imported, and `npm run check:api` runs the check.
if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}`
    || process.argv[1]?.endsWith("check-api.mjs")) {
  main().catch((e) => { console.error("check:api crashed:", e.message); process.exit(1) })
}
