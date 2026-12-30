// Guard of the rule "our architecture, never theirs". Run: node scripts/check-architecture-rule.mjs (part of prebuild).
// We reuse interface elements and business logic, and keep our own technical architecture. The rule cannot be cancelled.
// Each listed document carries it word for word in the paragraph right under the line <!-- RULE: our-architecture -->, or the build fails.
// The words live once, in scripts/our-architecture.mjs. `.claude/modes/build.md` must exist, the other documents are checked where they exist.
import fs from 'node:fs'
import path from 'node:path'
import { OUR_ARCHITECTURE, flat } from './our-architecture.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const ANCHOR = '<!-- RULE: our-architecture -->'
const DOCS = ['.claude/modes/build.md', '.claude/modes/build-design.md']
const REQUIRED = new Set(['.claude/modes/build.md'])
const want = flat(OUR_ARCHITECTURE)
const problems = []
let checked = 0
for (const rel of DOCS) {
  const file = path.join(ROOT, rel)
  if (!fs.existsSync(file)) {
    if (REQUIRED.has(rel)) problems.push(`${rel} is missing`)
    continue
  }
  checked++
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
  const at = lines.findIndex((l) => l.trim() === ANCHOR)
  if (at < 0) { problems.push(`${rel} — the rule is gone: no line ${ANCHOR}`); continue }
  const para = []
  for (let i = at + 1; i < lines.length && lines[i].trim() !== ''; i++) para.push(lines[i].replace(/^\s*>\s?/, ''))
  if (flat(para.join(' ')) !== want) problems.push(`${rel} — the paragraph under ${ANCHOR} is not the rule of scripts/our-architecture.mjs word for word`)
}
if (problems.length) {
  console.error(`===ARCHITECTURE_RULE_FAIL=== ${problems.length} problem(s):`)
  for (const p of problems) console.error('  ' + p)
  process.exit(1)
}
console.log(`===ARCHITECTURE_RULE_OK=== the rule stands word for word in ${checked} document(s)`)
