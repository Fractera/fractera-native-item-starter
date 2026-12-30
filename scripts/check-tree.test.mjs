// The guard of the common part: a clean element is green, and every forbidden thing, put in one by one, is red.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { filesOf, sealOf, treeWrong } from './check-tree.mjs'

const CLOSED = '// @api keep an order\nimport { refuse } from "@/lib/requests/door"\n\n// laid and closed\nexport const dynamic = "force-dynamic"\nexport function GET() { return refuse("closed") }\nexport function POST() { return refuse("closed") }\n'
const STARTER = {
  'README.md': '# starter\n', 'package.json': JSON.stringify({ scripts: { build: 'next build' }, dependencies: { next: '16.2.0' } }), 'tsconfig.json': JSON.stringify({ compilerOptions: { strict: true }, include: ['a'] }),
  'proxy.ts': 'export const gate = 1\n', 'app/README.md': '# app\n', 'app/layout.tsx': 'export default 1\n', 'app/api/network/[agent]/deal/route.ts': CLOSED,
  'components/ui/button.tsx': 'export const Button = 1\n', 'guide/index.md': '# Guide\n', '.claude/skills/README.md': '# skills\n', '.claude/skills/shadcn/SKILL.md': 'a skill\n', '.claude/skills/shadcn/rules/a.md': 'a\n', '.claude/skills/shadcn/assets/b.md': 'b\n',
  'own/README.md': '# own\n', 'own/engines/writer/engine.json': '{ "model": "gpt-5.5" }\n', 'own/tools/texts/post/run.mjs': 'export const run = 1\n', 'own/development/current-step.md': 'Слова человека\n',
  'OWN-SERVICE-PROPS/A2A-CARD.json': '{}', 'public/icons/a.png': 'x', 'scripts/tree.seal.json': '{}',
}
/** The starter itself: nothing in own/ but the places. */
const EMPTY = { 'own/engines/writer/engine.json': null, 'own/tools/texts/post/run.mjs': null }
const world = (/** @type {Record<string, string | null>} */ change = {}) => {
  const all = { ...STARTER, ...change }, read = (f) => (all[f] === undefined || all[f] === null ? null : Buffer.from(all[f]))
  return { files: Object.keys(all), read }
}
const seal = sealOf(world())
const judge = (change, more = {}) => treeWrong({ ...world(change), seal, ...more })

test('an element that only filled own/ and its settings is green', () => {
  assert.deepEqual(judge({}), [])
  assert.deepEqual(judge({
    'own/tools/texts/letter/run.mjs': 'export const run = 2\n', 'own/tools/texts/README.md': '# texts\n', 'own/engines/writer/engine.json': '{ "model": "claude-opus-5-6" }', 'own/INSTRUCTION.md': 'Напиши письмо\n', 'README.md': '# mail\n',
    'package.json': JSON.stringify({ scripts: { build: 'next build', mine: 'node own/x.mjs' }, dependencies: { next: '16.2.0', imapflow: '1.0.0' } }), 'OWN-SERVICE-PROPS/A2A-CARD.json': '{"name":"Mail"}',
    'tsconfig.json': JSON.stringify({ compilerOptions: { strict: true }, include: ['a', 'b'] }), 'components/ui/table.tsx': 'export const Table = 1\n', '.claude/skills/my-look/SKILL.md': 'a look\n', 'public/icons/a.png': 'y',
  }), [])
})

test('a file is the same on Windows', () => assert.deepEqual(judge({ 'proxy.ts': 'export const gate = 1\r\n' }), []))

const RED = /** @type {[string, Record<string, string | null>, RegExp][]} */ ([
  ['a changed file of the common part', { 'proxy.ts': 'export const gate = 0\n' }, /^proxy\.ts is changed/],
  ['a file of the common part that is gone', { 'app/layout.tsx': null }, /^app\/layout\.tsx is gone/],
  ['a file nobody knows', { 'lib/mail.ts': 'export {}\n' }, /^lib\/mail\.ts is a file nobody knows/],
  ['a route of its own', { 'app/letters/page.tsx': 'export default 1\n' }, /^app\/letters\/page\.tsx is a file nobody knows/],
  ['a changed primitive', { 'components/ui/button.tsx': 'export const Button = 2\n' }, /^components\/ui\/button\.tsx is changed/],
  ['a changed skill of the starter', { '.claude/skills/shadcn/SKILL.md': 'mine\n' }, /^\.claude\/skills\/shadcn\/SKILL\.md is changed/],
  ['a command of the starter rewritten', { 'package.json': JSON.stringify({ scripts: { build: 'echo' }, dependencies: { next: '16.2.0' } }) }, /the command “build”/],
  ['a package of the starter of another version', { 'package.json': JSON.stringify({ scripts: { build: 'next build' }, dependencies: { next: '15.0.0' } }) }, /the package “next”/],
  ['softer types', { 'tsconfig.json': JSON.stringify({ compilerOptions: { strict: false } }) }, /^tsconfig\.json/],
  ['a model in the code of a tool', { 'own/tools/texts/post/run.mjs': "const model = 'gpt-5.5-mini'\n" }, /^own\/tools\/texts\/post\/run\.mjs:1 names the model gpt-5\.5-mini/],
  ['a model on a page', { 'own/guide/index.md': '# Mail\nIt asks claude-opus-5-6.\n' }, /^own\/guide\/index\.md:2 names the model/],
  ['a page in another language', { 'own/guide/index.md': '# Почта\n' }, /^own\/guide\/index\.md:1 is not in English/],
  ['a dictionary', { 'own/words/ru.json': '{}' }, /^own\/words\/ru\.json looks like a dictionary/],
  ['a folder for languages', { 'own/guide/[lang]/index.md': '# a\n' }, /looks like a dictionary/],
  ['an open branch for other nodes', { 'app/api/network/[agent]/deal/route.ts': CLOSED.replace('{ return refuse("closed") }', '{ return Response.json({ ok: true }) }') }, /the branch for agents of other nodes is closed/],
  ['a fork without a README', { 'own/notes/a/x.md': 'x\n', 'own/notes/b/x.md': 'x\n' }, /^own\/notes forks into 2 folders/],
  ['an exception without the words of the owner', { 'own/tree-exceptions.json': '[{ "file": "proxy.ts", "why": "so" }]' }, /^own\/tree-exceptions\.json a line wants/],
])
for (const [name, change, says] of RED) test(`red: ${name}`, () => {
  const said = judge(change)
  assert.ok(said.some((w) => says.test(w)), `nothing said ${says}: ${JSON.stringify(said)}`)
})

test('an exception with the words of the owner is lawful, for its file alone', () => {
  const exception = { 'own/tree-exceptions.json': JSON.stringify([{ file: 'proxy.ts', why: 'the letters come by a gate of their own', words: 'пусть почта держит свой порт', day: '2026-12-30' }]) }
  assert.deepEqual(judge({ ...exception, 'proxy.ts': 'export const gate = 0\n' }), [])
  assert.equal(judge({ ...exception, 'proxy.ts': 'export const gate = 0\n', 'app/layout.tsx': 'x' }).length, 1)
})

test('the starter writes the seal, so its own change is not red; what no native may have is red there too', () => {
  assert.deepEqual(judge({ ...EMPTY, 'proxy.ts': 'export const gate = 0\n', 'lib/new.ts': 'export {}\n' }, { starter: true }), [])
  assert.equal(judge({ ...EMPTY, 'app/api/network/[agent]/deal/route.ts': 'export function GET() { return Response.json({}) }\n' }, { starter: true }).length, 1)
  assert.equal(judge({ ...EMPTY, 'guide/index.md': '# Привет\n' }, { starter: true }).length, 1)
  assert.equal(judge({ ...EMPTY, 'scripts/new.mjs': '// Проверка\n' }, { starter: true }).length, 1)
  assert.deepEqual(judge({ ...EMPTY, 'lib/new.test.mjs': '// Проверка\n' }, { starter: true }), [])
})

test('a sample put into the starter is red, and the same tool in an element is not', () => {
  assert.deepEqual(judge({}), [])
  const red = judge({}, { starter: true })
  assert.equal(red.length, 2)
  assert.match(red.join(' '), /own\/engines\/writer stands in the starter.*own\/tools\/texts stands in the starter/)
  assert.deepEqual(judge({ ...EMPTY, 'own/tools/README.md': '# tools\n' }, { starter: true }), [])
})

test('without git the seal alone is held; without the seal nothing is green', () => {
  assert.deepEqual(judge({ 'lib/unknown.ts': 'x' }, { whole: false }), [])
  assert.equal(judge({ 'proxy.ts': 'x' }, { whole: false }).length, 1)
  assert.match(judge({}, { seal: null })[0], /tree\.seal\.json is missing/)
})

test('a newborn inside a node whose git leaves it out has no git of its own; with its own it has', () => {
  const node = mkdtempSync(join(tmpdir(), 'node-')), at = join(node, 'WEB4-ITEMS', 'user', 'kettle'), git = (cwd) => execFileSync('git', ['init', '-q'], { cwd, stdio: 'ignore' })
  mkdirSync(at, { recursive: true })
  writeFileSync(join(node, '.gitignore'), '/WEB4-ITEMS/\n'); writeFileSync(join(at, 'README.md'), '# kettle\n')
  git(node)
  assert.deepEqual(filesOf(at), { files: null, whole: false })
  git(at)
  assert.deepEqual(filesOf(at), { files: ['README.md'], whole: true })
  rmSync(node, { recursive: true, force: true })
})

test('the name and the description of the passport are the words the person sees, in any language; the rest of it is in English', () => {
  const at = 'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json', passport = (more) => ({ [at]: `${JSON.stringify({ id: 'kettle', name: 'Чайник Марины', shortDescription: 'Кипятит воду — и говорит, когда готово.', ...more }, null, 2)}\n` })
  assert.deepEqual(judge(passport({})), [])
  assert.match(judge(passport({ accepts: 'вода' })).join(' '), /OWN-SERVICE-PROPS\.json:5 is not in English/)
})
