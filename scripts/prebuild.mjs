// EVERY CHECK OF THIS ELEMENT, BEFORE EVERY BUILD: `npm run prebuild` (npm runs it by itself before `npm run build`).
// The list below is the whole of it. What writes files runs first, one after another; the checks only read, so they run side by side.
// A green check says nothing; a red one is printed whole. One red check and there is no build.
// `--released`: a machine that only installs a released version leaves the tests out. They passed where the version was released, and a test
// that knows the clock or the speed of one machine must not stop another one.
import { spawn } from "node:child_process"
import { existsSync } from "node:fs"
import { cpus } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")

/** They write what the build reads: the fonts of the site, the registries gathered out of the folders. */
export const WRITERS = [
  "scripts/own.mjs",
  "scripts/local-fonts.mjs",
  "scripts/check-tree.mjs --seal", // the last one: it holds what the others wrote
]

/** They only look. A new check is a new line here. */
export const CHECKS = [
  // the common part and own/
  "scripts/check-tree.mjs",
  "scripts/check-tree.test.mjs",
  "scripts/own-add.test.mjs",
  // the site
  "scripts/check-site.mjs",
  "scripts/check-parts.test.mjs", // the check itself reads the built pages: the last step of `npm run build`
  "lib/site/addresses.test.mjs",
  "scripts/check-contrast.mjs",
  "scripts/stamp-widget-ids.mjs",
  "scripts/public-face.test.mjs",
  "scripts/check-prototypes.mjs",
  // the doors and those who call them
  "scripts/check-api.mjs",
  "scripts/check-a2a-card.mjs",
  "lib/requests/keys.test.mjs",
  "lib/requests/journal.test.mjs",
  "lib/requests/requests.test.mjs",
  "lib/node-key.test.mjs",
  "lib/neighbour.test.mjs",
  "lib/a2a/guard.test.mjs",
  "scripts/check-element-key.mjs",
  "scripts/store-key.test.mjs",
  "scripts/ask-person-for.test.mjs",
  // the hour and the place
  "lib/clock.test.mjs",
  "scripts/check-two-places.mjs",
  "scripts/check-two-places.test.mjs",
  // the code and its settings
  "scripts/check-scripts-syntax.mjs",
  "scripts/check-live-env.mjs",
  "lib/live-env.test.mjs",
  "scripts/check-case.mjs",
  "scripts/check-config-schemas.mjs",
  "scripts/scan-broken-characters.mjs",
  "--no-warnings lib/design-brief-shape.test.mjs",
  // the instruction, the skills, the documents
  "scripts/check-instruction.mjs",
  "scripts/check-instruction.test.mjs",
  "scripts/check-architecture-rule.mjs",
  "scripts/check-dev-docs.mjs",
]

/** Does this line prove the code (a test), or does it look at this folder? */
const isProof = (line) => /\.test\.mjs(?: |$)/.test(line)
/** The checks of this run. @param {boolean} released */
export const checksOf = (released) => (released ? CHECKS.filter((line) => !isProof(line)) : CHECKS)

const run = (line) => new Promise((done) => {
  const at = Date.now()
  let said = ""
  const child = spawn(process.execPath, line.split(" "), { cwd: ROOT, windowsHide: true })
  child.stdout.on("data", (b) => { said += b })
  child.stderr.on("data", (b) => { said += b })
  child.on("error", (e) => done({ line, code: 1, said: String(e), ms: Date.now() - at }))
  child.on("close", (code) => done({ line, code: code ?? 1, said, ms: Date.now() - at }))
})

async function all(released) {
  const checks = checksOf(released), left = CHECKS.length - checks.length
  const started = Date.now()
  const red = []
  for (const line of WRITERS) {
    const r = await run(line)
    if (r.code !== 0) red.push(r)
  }
  const waiting = [...checks]
  const lanes = Math.max(2, Math.min(cpus().length, Number(process.env.PREBUILD_LANES) || 6))
  await Promise.all(Array.from({ length: lanes }, async () => {
    for (let line = waiting.shift(); line; line = waiting.shift()) {
      const file = line.split(" ").find((w) => w.endsWith(".mjs")) ?? line
      const r = existsSync(join(ROOT, file)) ? await run(line) : { line, code: 1, said: "this check is on the list and its file is gone", ms: 0 }
      if (r.code !== 0) red.push(r)
    }
  }))
  for (const r of red) console.error(`\n✗ ${r.line}\n${r.said.trim()}`)
  const total = WRITERS.length + checks.length
  console.log(`\n${red.length ? "===PREBUILD_FAILED===" : "===PREBUILD_OK==="} ${total - red.length} of ${total} checks, ${((Date.now() - started) / 1000).toFixed(1)} s${left ? `; ${left} tests passed where this version was released` : ""}`)
  process.exit(red.length ? 1 : 0)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await all(process.argv.includes("--released"))
