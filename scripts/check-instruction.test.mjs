#!/usr/bin/env node
// Each fault the check of the instruction was made for is put into a small element, one by one, and has to be found.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { instructionWrong } from './check-instruction.mjs'

const MODES = ['build', 'build-design', 'build-texts']
const skill = (name, body, about = 'Work skill. Draws a dot. Load it when a dot is asked for.', kind = 'working') => `---\nname: ${name}\ndescription: >\n  ${about}\n---\n\n# ${name}\n\n**Process: ${kind}**\n\n${body}\n`
const FIVE = '## When\n\nA dot.\n\n## What can be done\n\nA dot.\n\n## What cannot be done yet\n\nTwo dots.\n\n## The command\n\nnpm run tool:ask -- shapes/dot\n\n## What to say\n\nHere it is.'
const plugin = (name) => JSON.stringify({ name, defaultEnabled: true })
const MINE = `# Only this element\n\n${['Who I am', 'What comes in and what goes out', 'In which order I work', 'What to watch', 'What I cannot do yet', 'The wish and its skill', 'Evolution'].map((h) => `## ${h}\n\nA dot.`).join('\n\n')}\n`
const whole = () => ({
  'CLAUDE.md': '# The instruction\n\nAsk with `npm run tool:ask`, see `own/INSTRUCTION.md` and the skill `who-asked`.\n\n@own/INSTRUCTION.md\n',
  'own/INSTRUCTION.md': MINE,
  ...Object.fromEntries(MODES.map((m) => [`.claude/modes/${m}.md`, '# A pass\n\nBuild.\n'])),
  '.claude/skills/daily/.claude-plugin/plugin.json': plugin('daily'),
  '.claude/skills/own/.claude-plugin/plugin.json': plugin('own'),
  '.claude/skills/daily/skills/who-asked/SKILL.md': skill('who-asked', 'Read `scripts/registry.json`.'),
  '.claude/skills/humanizer/SKILL.md': skill('humanizer', 'Words.'),
  '.claude/skills/humanizer/SOURCE.md': 'From: somebody\nProcess: both\nPass: texts\n',
  'own/skills/draw-a-dot/SKILL.md': skill('draw-a-dot', FIVE),
  'own/tools/README.md': '# tools\n', 'own/engines/README.md': '# engines\n', 'own/tools/shapes/README.md': '# shapes\n', 'own/tools/shapes/dot/README.md': '# dot\n',
  'own/tools/shapes/group.json': '{"what":"Shapes"}', 'own/tools/shapes/dot/run.mjs': 'export const run = () => ({})\n',
  'own/tools/shapes/dot/tool.json': '{"name":"dot","what":"A dot","version":"1.0.0","changed":"2026-12-30","engines":[],"input":{"type":"object"},"answer":"a dot"}',
  'own/tools/shapes/dot/examples.json': '[{"when":"a dot","ask":{"input":{}},"answer":{}}]',
  'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json': '{"id":"dots"}',
  'package.json': JSON.stringify({ scripts: { 'tool:ask': 'node a', 'check:site': 'node b' } }),
  'scripts/registry.json': JSON.stringify({ groups: [{ name: 'Tools', what: 'Tools', commands: { 'tool:ask': { what: 'asks', takes: 'a tool', gives: 'an answer' } } }, { name: 'Checks', what: 'Checks', check: true, commands: { 'check:site': { what: 'looks at the site' } } }] }),
})

let n = 0
/** @param {(files: Record<string, string>) => void} change @param {RegExp | null} found */
function sample(change, found) {
  const root = mkdtempSync(join(tmpdir(), 'instruction-')), files = whole()
  change(files)
  for (const [f, text] of Object.entries(files)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text) }
  const wrong = instructionWrong(root)
  if (found) assert.ok(wrong.length === 1 && found.test(wrong[0]), `${found} was not the one thing found: ${JSON.stringify(wrong)}`)
  else assert.deepEqual(wrong, [])
  rmSync(root, { recursive: true, force: true })
  n++
}
const swap = (f, a, b) => (files) => { assert.ok(files[f].includes(a), `${f} has no ${a}`); files[f] = files[f].replace(a, b) }
const put = (f, text) => (files) => { files[f] = text }
const OWN = 'own/INSTRUCTION.md', DOT = 'own/skills/draw-a-dot/SKILL.md', WHO = '.claude/skills/daily/skills/who-asked/SKILL.md', REGISTRY = 'scripts/registry.json'

sample(() => {}, null)
sample(swap('CLAUDE.md', '\n@own/INSTRUCTION.md', ''), /CLAUDE\.md must end with the line @own/)
sample(swap('CLAUDE.md', 'Ask with', `${'word '.repeat(2400)}Ask with`), /CLAUDE\.md has \d+ letters/)
sample(swap('CLAUDE.md', 'npm run tool:ask', 'npm run tool:beg'), /names the command “npm run tool:beg”/)
sample(swap('CLAUDE.md', 'see `own/INSTRUCTION.md`', 'see `own/PLAN.md`'), /names the file own\/PLAN\.md/)
sample(swap('CLAUDE.md', 'the skill `who-asked`', 'the skill `who-paid`'), /names the skill “who-paid”/)
sample(swap(OWN, '## What to watch', '## What to see'), /has no part “## What to watch”/)
sample(swap(OWN, 'A dot.', 'It answers at /api/callers.'), /names a road of the server/)
sample(swap(OWN, 'A dot.', 'The work is in run.mjs.'), /names a file of code/)
sample(swap(OWN, 'A dot.', 'A dot.\n\n<!-- private -->\nСкажи ему: рисуй точку — по /api/dots, see run.mjs and `own/GONE.md`.\n<!-- /private -->'), null)
sample(swap(OWN, 'A dot.', 'A dot.\n\n<!-- private -->\nWords.\n<!-- /private -->\n\nIt answers at /api/dots.'), /names a road of the server/)
sample((files) => { files[OWN] += '\n<!-- private -->\nWords.\n' }, /opens a private part and does not close it/)
sample(swap(OWN, 'A dot.', 'I am the starter.'), /still says “I am the starter”/)
sample((files) => { swap(OWN, 'A dot.', 'I am the starter.')(files); files['OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json'] = '{"id":"item"}' }, null)
sample((files) => { delete files['.claude/modes/build-texts.md'] }, /build-texts\.md is missing/)
sample(put('.claude/skills/mine/SKILL.md', skill('mine', 'x')), /\.claude\/skills\/mine is a skill of nobody/)
sample(swap(WHO, 'name: who-asked', 'name: who'), /must have “name: who-asked”/)
sample(swap(WHO, 'description: >\n  Work', 'description: Work'), /needs its description as/)
sample(swap(WHO, 'Work skill. Draws', 'Draws'), /must begin its description with one of/)
sample(swap(WHO, 'Draws a dot.', `Draws ${'a dot and '.repeat(50)}a dot.`), /has a description of \d+ letters/)
sample(swap(WHO, '**Process: working**', '**Process: build**'), /must say \*\*Process: working\*\*/)
sample(swap(WHO, '`scripts/registry.json`', '`npm run gone`'), /who-asked\/SKILL\.md names the command “npm run gone”/)
sample(swap('.claude/skills/humanizer/SOURCE.md', 'Pass: texts\n', ''), /needs a line “Pass:/)
sample(put('.claude/skills/daily/.claude-plugin/plugin.json', plugin('other')), /must have “name”: “daily”/)
sample(swap(DOT, '\n\nTwo dots.', ''), /has nothing under “## What cannot be done yet”/)
sample((files) => { delete files[DOT] }, /own\/tools\/shapes\/dot has no skill/)
sample((files) => { files['own/skills/draw-a-line/SKILL.md'] = skill('draw-a-line', FIVE.replace('shapes/dot', 'shapes/line')) }, /asks the tool shapes\/line, and there is none/)
sample(put('package.json', JSON.stringify({ scripts: { 'tool:ask': 'node a', 'check:site': 'node b', mine: 'node c' } })), /does not know the command “mine”/)
sample((files) => { files['package.json'] = JSON.stringify({ scripts: { 'tool:ask': 'node a', 'check:site': 'node b', mine: 'node c' } }); files['own/commands.json'] = JSON.stringify({ groups: [{ name: 'Mine', what: 'Mine', commands: { mine: { what: 'does it', takes: 'x', gives: 'y' } } }] }) }, null)
sample(put('package.json', JSON.stringify({ scripts: { 'tool:ask': 'node a' } })), /names the command “check:site”, and package\.json has none/)
sample(swap(REGISTRY, '"takes":"a tool",', ''), /“tool:ask” needs “what”, “takes” and “gives”/)
console.log(`===INSTRUCTION_TEST_OK=== ${n} samples`)
