// Guard of the instruction by modes. The main instruction is `CLAUDE.md` plus the mode file of the session: `.claude/modes/build.md`.
// A native element has no work process, so there is no `work.md`. The core's bridge adds the mode file with `--append-system-prompt-file`.
// ⚠ A section in the wrong file does not reach its session, and a section in two files drifts apart silently.
// Checks: the files exist, each known section is once and in its own file, no `## ` heading is in two files,
// and `CLAUDE.md` names the mode file.
// A new section that is not in the list is allowed, a repeat is not. Exit code 1 fails the build.
import { existsSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
// The design pass and the texts pass each have their own file of laws: the bridge adds it after build.md, which keeps the section "Passes".
const PLACE = {
  'CLAUDE.md': ['1. Role and goal', '2. Where you live', '3. Your session', '4. Process', '5. On wake', '6. Protocols', '7. Laws everywhere', '8. Skills by group', '9. Glossary', '10. Where the details are', '12. Evolution'],
  '.claude/modes/build.md': ['Confirm the request first', 'Plan the checks before the work', 'Steps', 'Skills of the build session',
    'Passes', 'Page', 'Report what a person can see', 'Tree'],
  '.claude/modes/build-design.md': ['The design pass', 'Design skill'],
  '.claude/modes/build-texts.md': ['The texts pass', 'Texts'],
}
const problems = []
const headings = {}
for (const f of Object.keys(PLACE)) {
  const p = join(ROOT, f)
  if (!existsSync(p)) { problems.push(`${f}: the file is missing`); headings[f] = []; continue }
  headings[f] = readFileSync(p, 'utf8').replace(/\r\n/g, '\n').split('\n').filter((l) => l.startsWith('## ')).map((l) => l.slice(3).trim())
}
const all = Object.entries(headings).flatMap(([f, hs]) => hs.map((h) => [f, h]))
const starts = (h, s) => h.startsWith(s)
for (const [f, list] of Object.entries(PLACE)) {
  for (const s of list) {
    const found = all.filter(([, h]) => starts(h, s))
    if (found.length === 0) problems.push(`section "${s}" is not found anywhere: its place is ${f}`)
    else if (found.length > 1) problems.push(`section "${s}" appears ${found.length} times: ${found.map(([g]) => g).join(', ')}`)
    else if (found[0][0] !== f) problems.push(`section "${s}" is in ${found[0][0]}, but its place is ${f}`)
  }
}
const seen = new Map()
for (const [f, h] of all) {
  if (seen.has(h)) problems.push(`heading "${h}" is repeated: ${seen.get(h)} and ${f}`)
  else seen.set(h, f)
}
const claude = existsSync(join(ROOT, 'CLAUDE.md')) ? readFileSync(join(ROOT, 'CLAUDE.md'), 'utf8') : ''
for (const f of ['.claude/modes/build.md']) if (!claude.includes(f)) problems.push(`CLAUDE.md does not name ${f}`)

if (problems.length) {
  console.error('===INSTRUCTION_MODES_FAIL=== the instructions for the modes are out of line (CLAUDE.md + .claude/modes/):')
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
const count = Object.values(PLACE).flat().length
console.log(`===INSTRUCTION_MODES_OK=== sections in their places: ${count} (CLAUDE.md ${headings['CLAUDE.md'].length}, build ${headings['.claude/modes/build.md'].length})`)
