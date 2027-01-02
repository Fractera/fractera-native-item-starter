// A function and its page grow together: no tool before its page, no build with a function nobody tells, no changed function under an old page.
// The real commands run in an element of its own git: `node lib/own/told.test.mjs`.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { mapOf, siteWrong } from '../../scripts/check-site.mjs'
import { pagesBehind, tellsWrong, untold } from './told.mjs'

const HOME = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), root = realpathSync(mkdtempSync(join(tmpdir(), 'told-')))
after(() => rmSync(root, { recursive: true, force: true }))
for (const k of Object.keys(process.env)) if (k.startsWith('GIT_')) delete process.env[k]

const page = (path, tells, more = {}) => /** @type {any} */ ({ path, file: `own/guide${path}.md`, own: true, skeleton: false, closed: false, tells, ...more })
const own = { groups: [{ name: 'water', tools: [{ name: 'boil' }] }], engines: [{ name: 'gas', sheet: { payer: 'caller' } }, { name: 'pipe', sheet: { payer: 'nobody' } }] }

test('a tool stands under “How it works”, a service with a key under “Set up”; an outline and another section do not count', () => {
  const told = [page('/how-it-works/boil', ['tool water/boil']), page('/set-up', ['service gas'])]
  assert.deepEqual(untold(own, told), [])
  assert.deepEqual(untold(own, []).map((l) => l.split(' is there')[0]), ['tool water/boil', 'service gas'])
  assert.equal(untold(own, [page('/cases', ['tool water/boil']), told[1]]).length, 1)
  assert.equal(untold(own, [{ ...told[0], skeleton: true }, told[1]]).length, 1)
  assert.equal(untold(own, [{ ...told[0], own: false }, told[1]]).length, 1)
})

test('a page may be ahead of its function only while it is closed to a search', () => {
  assert.deepEqual(tellsWrong(own, page('/how-it-works', ['tool water/boil', 'service pipe'])), [])
  assert.match(tellsWrong(own, page('/how-it-works', ['tool water/freeze']))[0], /does not have it/)
  assert.deepEqual(tellsWrong(own, page('/how-it-works', ['tool water/freeze'], { closed: true })), [])
  assert.match(tellsWrong(own, page('/how-it-works', ['boil'], { closed: true }))[0], /and not “boil”/)
})

test('a changed function asks for its page, or for the reason why the page stands', () => {
  const pages = [page('/how-it-works', ['tool water/boil'])], last = (words) => ({ version: '1.2.0', added: [], changed: [{ what: 'tool water/boil', words }] }), diff = (...changed) => ({ added: [], changed, removed: [] })
  assert.match(pagesBehind(last('boils faster'), diff('tool water/boil'), pages)[0], /own\/guide\/how-it-works\.md says what it said before/)
  assert.deepEqual(pagesBehind(last('boils faster'), diff('tool water/boil', 'page /how-it-works'), pages), [])
  assert.equal(pagesBehind(last('boils faster'), diff('tool water/boil', 'page /cases'), pages).length, 1)
  assert.deepEqual(pagesBehind(last('no error at zero cups. The page stands: it never spoke of zero cups.'), diff('tool water/boil'), pages), [])
  assert.equal(pagesBehind(last('boils faster. The page stands:'), diff('tool water/boil'), pages).length, 1, 'a reason is words')
  assert.deepEqual(pagesBehind(last('x'), diff('skill boil'), pages), [])
})

test('the whole road by the real commands: page, tool, version, change', () => {
  for (const f of ['lib', 'scripts', 'guide', 'app', 'config', '.claude', 'OWN-SERVICE-PROPS', 'package.json', 'CLAUDE.md', '.gitignore', 'STARTER-VERSIONS.md']) cpSync(join(HOME, f), join(root, f), { recursive: true })
  const put = (f, text) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text) }, read = (f) => readFileSync(join(root, f), 'utf8')
  for (const f of ['INSTRUCTION.md', 'tools/README.md', 'engines/README.md', 'versions/README.md', 'guide/README.md', 'skills/README.md']) put(`own/${f}`, '# here: a folder\n\n## Who I am\n\nI boil water.\n')
  put('own/versions/1.0.0.md', '---\nversion: 1.0.0\ndate: 2026-12-30\ntitle: An empty native element\ntools:\n---\n\n## What\n\nEmpty.\n\n## Why\n\nIt begins.\n\n## Proof\n\nNone.\n\n## The way back\n\nNone.\n')
  put('own/versions/registry.json', '{"1.0.0":{}}'); put('own/versions/own.json', '{"1.0.0":{}}')
  put('OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json', JSON.stringify({ ...JSON.parse(read('OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json')), id: 'cabc12' }))
  const git = (...a) => { const r = spawnSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@t.invalid', '-c', 'core.autocrlf=false', ...a], { encoding: 'utf8', windowsHide: true }); assert.equal(r.status, 0, r.stderr) }
  const run = (file, ...a) => { const r = spawnSync(process.execPath, [join(root, 'scripts', file), ...a], { cwd: root, encoding: 'utf8', windowsHide: true }); return { ok: r.status === 0, said: r.stdout + r.stderr } }
  const words = (n, say) => put(`own/versions/${n}.md`, read(`own/versions/${n}.md`).replace(/^(- \S+ \S+:)$/gm, `$1 ${say}`).replace(/^(## (?:What|Why|Proof|The way back))\n\n(?=\n|$)/gm, '$1\n\nWords.\n'))
  const told = (text) => `---\nheading: How does it count?\nanswer: It counts.\nchanged: 2027-01-02\nsearch: no\ntells: tool texts/count\n---\n${text} ${Array(50).fill('word').join(' ')}\n\n\`\`\`exchange\nThe app asks\nGET /api/health\n---\nIt works\n200\n{}\n\`\`\`\n`
  git('init', '-q'); git('add', '-A'); git('commit', '-q', '-m', 'born')

  // no page: the command makes nothing, whatever the site is open to
  const add = ['tool', 'texts', 'count', 'counts the words of a text', '--group', 'Texts']
  const early = run('own-add.mjs', ...add); assert.equal(early.ok, false); assert.match(early.said, /the page comes first.*tells: tool texts\/count/); assert.ok(!existsSync(join(root, 'own/tools/texts')))
  put('own/guide/how-it-works.md', told('It counts.')); const made = run('own-add.mjs', ...add); assert.ok(made.ok, made.said)

  // a tool whose page is taken away, and a home that is not written, are due while the whole site is closed
  const due = () => mapOf(root).due.join('\n')
  assert.equal(mapOf(root).owed, false); assert.match(due(), /“Description” \(\/\) is not written/); assert.doesNotMatch(due(), /tool texts\/count|\/cases|\/set-up/)
  put('own/guide/index.md', told('The home.').replace(/^tells.*\n/m, '')); assert.equal(due(), '')
  put('own/guide/how-it-works.md', told('It counts.').replace(/^tells.*\n/m, '')); assert.match(due(), /^tool texts\/count is there and no page tells it/)
  put('own/guide/how-it-works.md', told('It counts.')); assert.deepEqual(siteWrong(root).filter((w) => w.includes('«tells»')), [])

  assert.ok(run('own.mjs', 'version', '1.1.0', 'The first tool').ok); words('1.1.0', 'counts.'); const first = run('own.mjs'); assert.ok(first.ok, first.said); git('add', '-A'); git('commit', '-q', '-m', 'one')
  // the tool changes alone: red as a draft and red when the version was committed without the check
  put('own/tools/texts/count/run.mjs', `${read('own/tools/texts/count/run.mjs')}// another way\n`); put('own/tools/texts/count/tool.json', read('own/tools/texts/count/tool.json').replace('"1.0.0"', '"1.0.1"'))
  assert.ok(run('own.mjs', 'version', '1.1.1', 'Counts otherwise').ok); words('1.1.1', 'counts otherwise.')
  const alone = run('own.mjs'); assert.equal(alone.ok, false); assert.match(alone.said, /tool texts\/count is different in version 1\.1\.1, and own\/guide\/how-it-works\.md says what it said before/)
  git('add', '-A'); git('commit', '-q', '-m', 'past the check'); assert.match(run('own.mjs').said, /says what it said before/)
  git('reset', '-q', '--soft', 'HEAD~1')
  put('own/guide/how-it-works.md', told('It counts otherwise.')); assert.ok(run('own.mjs', 'version', '1.1.1', 'Counts otherwise').ok); words('1.1.1', 'says how it counts now.')
  const both = run('own.mjs'); assert.ok(both.ok, both.said)
})
