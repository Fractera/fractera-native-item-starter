// GUARD OF SKILL PROCESS AND GROUPS: with no process named, a request of the working process (a reminder, data) can get built as code.
// An own skill lies in `.claude/skills/<group>/skills/<skill>/`, a group of `GROUPS`; Claude Code does not load one at the group's root.
// Its `description` starts with `Builder skill`, `Work skill` or `Both natures`, and a `**Process: build|working|both**` line agrees.
// A vendored skill (with `SOURCE.md`) stays in the root, unchanged, with a `Process:` line in `SOURCE.md`.
// Skill names are unique in the element.
// Every skill named in a text must exist. The rule for the agent: `CLAUDE.md`, "Skills by group". A violation fails the build (code 1).
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIR = join(ROOT, '.claude', 'skills')
const KIND = { 'Builder skill': 'build', 'Work skill': 'working', 'Both natures': 'both' }
// The groups an own skill may lie in. One session does all the work, so there is no working-process group and no messenger group.
const GROUPS = ['build-skills', 'own-service-props-skills']

const problems = []
// Claude Code gives the skill list window (200 000) × 4 × `skillListingBudgetFraction` characters,
// and without that setting a server flag gives 30 000 (read in Claude Code 2.1.336). Over it a skill loses its whole
// description and stops waking. The node writes every element a fraction that fits its listing, never under 30 000 (the core's
// element-isolate). PASS_MAX is our cost ceiling under that floor, the plugins' skills riding on top. One description is at most DESC_MAX.
const DESC_MAX = 440
const PASS_MAX = 28000
const DESCS = []
const descOf = (fm) => {
  const lines = fm.split('\n'); const i = lines.findIndex((l) => /^description:/.test(l)); if (i < 0) return ''
  let j = i + 1; while (j < lines.length && /^\s/.test(lines[j])) j++
  return [lines[i].replace(/^description:\s*([>|]-?)?\s*/, ''), ...lines.slice(i + 1, j)].map((l) => l.trim()).filter(Boolean).join(' ').replace(/^["']|["']$/g, '')
}
const seen = new Map()
let count = 0
// A skill with no row in the group table is not found by mode.
// The rows live where a session reads them: `CLAUDE.md` ("Skills by group") and `.claude/modes/build.md`.
const TABLE_FILES = ['CLAUDE.md', '.claude/modes/build.md']
const tableIn = (f) => {
  const text = existsSync(join(ROOT, f)) ? readFileSync(join(ROOT, f), 'utf8').replace(/\r\n/g, '\n') : ''
  const at = text.indexOf('| Group | Mode | Skills |')
  if (at < 0) return ''
  const end = text.indexOf('\n\n', at)
  return text.slice(at, end < 0 ? undefined : end)
}
const table = TABLE_FILES.map(tableIn).join('\n')
const rowOf = (group) => table.split('\n').find((l) => l.startsWith(`| ${group} `)) ?? ''
const inRow = (group, name) => rowOf(group).includes('`' + name + '`')
const dirs = (p) => (existsSync(p) ? readdirSync(p).filter((n) => statSync(join(p, n)).isDirectory()) : [])
const note = (name, where) => { if (seen.has(name)) problems.push(`${name}: the same name is already in ${seen.get(name)}`); seen.set(name, where) }

function own(dir, name, group) {
  count++
  note(name, group)
  const file = join(dir, 'SKILL.md')
  if (!existsSync(file)) { problems.push(`${group}/${name}: no SKILL.md`); return }
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  const desc = text.match(/^description:\s*>?-?\s*\n?\s*(.*)$/m)?.[1] ?? ''
  const lead = Object.keys(KIND).find((k) => desc.startsWith(k))
  const body = text.match(/^\*\*Process: (build|working|both)\*\*/m)?.[1]
  if (!lead) problems.push(`${name}: description does not start with “Builder skill” / “Work skill” / “Both natures”`)
  if (!body) problems.push(`${name}: the body has no “**Process: build|working|both**” line`)
  if (lead && body && KIND[lead] !== body) problems.push(`${name}: description says “${lead}”, but the body says “Process: ${body}”`)
  if (!inRow(group, name)) problems.push(`${name}: not in the “${group}” row of the group table (CLAUDE.md or .claude/modes/<mode>.md)`)
  // The head must parse and the description must be short. A plain one-line description with «: » inside is not valid YAML,
  // a folded scalar (`description: >`) cannot break that way.
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? ''
  if (!new RegExp(`^name: ${name}$`, 'm').test(fm)) problems.push(`${name}: the header has no “name: ${name}”: the skill name equals its folder`)
  if (!/^description: [>|]-?\n(  .*\n?)+/m.test(fm + '\n')) problems.push(`${name}: description is not a folded line “description: >” with a two-space indent: a one-line one with “: ” inside breaks YAML`)
  const d = descOf(fm)
  DESCS.push({ group, name, len: name.length + d.length + 4 })
  if (d.length > DESC_MAX) problems.push(`${name}: description characters: ${d.length}, limit ${DESC_MAX}: move details into the skill body (717-4)`)
}

for (const name of dirs(DIR)) {
  const dir = join(DIR, name)
  const manifest = join(dir, '.claude-plugin', 'plugin.json')
  if (existsSync(manifest)) {
    if (!GROUPS.includes(name)) { problems.push(`${name}: the group is not in the list (${GROUPS.join(', ')})`); continue }
    let m = {}
    try { m = JSON.parse(readFileSync(manifest, 'utf8')) } catch { problems.push(`${name}: plugin.json cannot be read`) }
    if (m.name !== name) problems.push(`${name}: plugin.json has name “${m.name}”: Claude Code will name the skills by it, not by the folder`)
    if (typeof m.defaultEnabled !== 'boolean') problems.push(`${name}: plugin.json has no defaultEnabled`)
    for (const stray of dirs(dir).filter((n) => n !== 'skills' && n !== '.claude-plugin')) {
      problems.push(`${name}/${stray}: Claude Code will not load a skill in the group root: its place is in ${name}/skills/`)
    }
    for (const skill of dirs(join(dir, 'skills'))) own(join(dir, 'skills', skill), skill, name)
    continue
  }
  if (existsSync(join(dir, 'SOURCE.md'))) {
    count++
    note(name, 'the root')
    const source = readFileSync(join(dir, 'SOURCE.md'), 'utf8')
    if (!/^Process: (build|working|both)\b/m.test(source)) problems.push(`${name}: an outside skill without a “Process: build|working|both” line in SOURCE.md`)
    // The `Pass:` line names the build passes where the bridge turns a vendored skill on: one or more, written before any long dash.
    const pass = /^Pass:\s*(.+)$/m.exec(source)?.[1]?.split(' — ')[0].split(/[\s,;]+/).filter(Boolean) ?? []
    if (!pass.length || pass.some((p) => !['main', 'design', 'texts', 'study'].includes(p))) problems.push(`${name}: an outside skill without a “Pass: main|design|texts|study” line in SOURCE.md: the node does not know in which pass to turn it on`)
    const vfm = (existsSync(join(dir, 'SKILL.md')) ? readFileSync(join(dir, 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n') : '').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''
    DESCS.push({ group: 'vendored', name, passes: pass, len: name.length + Math.min(descOf(vfm).length, 1536) + 4 })
    if (!inRow('vendored', name)) problems.push(`${name}: not in the “vendored” row of the group table (CLAUDE.md or .claude/modes/<mode>.md)`)
    continue
  }
  problems.push(`${name}: your own skill is in the root of .claude/skills: its place is in the group of its mode (${GROUPS.join(', ')})`)
}

// A skill path in a text or a program must lead to a folder that exists: an agent that follows an old `.claude/skills/<skill>` finds nothing.
// A path with an insert (`<group>`) is checked up to the `<`. A path of a person's home folder (`~/.claude/skills`) is not ours.
const tracked = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).split('\n')
  .filter((f) => /\.(md|mjs|cjs|js|ts|tsx|json)$/.test(f) && !f.endsWith('tree-manifest.json'))
for (const f of tracked) {
  let text = ''
  try { text = readFileSync(join(ROOT, f), 'utf8') } catch { continue }
  for (const m of text.matchAll(/(~\/|[\w.-]\/)?\.claude\/skills\/[A-Za-z0-9._/-]*/g)) {
    if (m[1]) continue
    const path = m[0].replace(/[./-]+$/, '')
    if (!existsSync(join(ROOT, path))) problems.push(`${f}: the path “${path}” leads nowhere: skills of your own groups are in .claude/skills/<group>/skills/`)
  }
}

// A skill named in a text must exist, or the agent that follows it gets "Unknown skill". Checked: a hyphenated name next to the word skill,
// the first column of the table in `.claude/skills/README.md`, names in the "Skills by group" table, and `/<group>:<skill>` commands.
// A command's skill must lie in that group. A bare name in backticks without the word skill is not checked: it looks like a word of code.
// Read: CLAUDE.md, .claude/, scripts/, own/development/README.md. The core's main agent skills (`lib/main-agent/skills/`) are real too.
const CORE_SKILLS = ['answer-element', 'ask-element', 'create-element', 'route-to-element', 'supervise-element']
const reads = (f) => f === 'CLAUDE.md' || f.startsWith('.claude/') || f.startsWith('scripts/') || f === 'own/development/README.md'
// The text of a vendored skill (a folder with `SOURCE.md` in the root of `.claude/skills/`) is not edited by hand and names skills of its
// own world, so it is not checked for the names of this element.
const vendoredText = (f) => { const p = f.split('/'); return p[0] === '.claude' && p[1] === 'skills' && p.length > 3 && existsSync(join(ROOT, '.claude', 'skills', p[2], 'SOURCE.md')) }
const named = (f, name, how) => { if (!seen.has(name) && !CORE_SKILLS.includes(name)) problems.push(`${f}: ${how} names the skill “${name}”, which does not exist`) }
const KEBAB = '([a-z0-9]+(?:-[a-z0-9]+)+)'
for (const f of tracked.filter((x) => reads(x) && !vendoredText(x))) {
  let text = ''
  try { text = readFileSync(join(ROOT, f), 'utf8') } catch { continue }
  for (const m of text.matchAll(new RegExp(String.raw`\b[Ss]kills?\s+` + '`?' + KEBAB + String.raw`\b`, 'g'))) named(f, m[1], 'the text')
  for (const m of text.matchAll(new RegExp('`' + KEBAB + '`' + String.raw`\s+skill\b`, 'g'))) named(f, m[1], 'the text')
  for (const m of text.matchAll(/\/(build-skills|workspace-skills|messenger-skills|own-service-props-skills):([a-z0-9-]+)/g)) {
    if (seen.get(m[2]) !== m[1]) problems.push(`${f}: the command “/${m[1]}:${m[2]}” leads nowhere: group ${m[1]} has no such skill`)
  }
  if (f === '.claude/skills/README.md') for (const m of text.matchAll(/^\| `([^`]+)` \|/gm)) named(f, m[1], 'a table row')
}
for (const row of table.split('\n').filter((l) => l.startsWith('| '))) {
  for (const m of row.matchAll(/`([a-z0-9][a-z0-9-]*)`/g)) named('CLAUDE.md', m[1], 'the “Skills by group” table')
}

// The list a build session sees: the groups whose row says `build` or `every mode`, plus the vendored skills of that pass.
const buildGroups = table.split('\n').filter((l) => /^\| [a-z-]+ \| [^|]*\b(build|every mode)\b/.test(l) && !l.startsWith('| vendored ')).map((l) => l.split('|')[1].trim())
const listSize = {}
for (const p of ['main', 'design', 'texts', 'study']) {
  listSize[p] = DESCS.filter((s) => (s.group === 'vendored' ? s.passes?.includes(p) : buildGroups.includes(s.group))).reduce((a, s) => a + s.len, 0)
  if (listSize[p] > PASS_MAX) problems.push(`pass ${p}: skill list characters: ${listSize[p]}, limit ${PASS_MAX} (our price ceiling, below the node budget floor of 30 000): shorten the descriptions`)
}

if (problems.length) {
  console.error(`===SKILL_PROCESS_FAIL=== a skill without a process or outside its group (CLAUDE.md, “Skills by group”):`)
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log(`===SKILL_PROCESS_OK=== process and group are named for all skills: ${count}; skills named in texts exist; build list: ${Object.entries(listSize).map(([p, n]) => `${p} ${n}`).join(', ')} of ${PASS_MAX}`)
