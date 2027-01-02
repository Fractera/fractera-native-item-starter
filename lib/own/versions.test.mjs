// Nothing of an element changes in silence: the command writes the names, the check is red until each is said in words, and a committed version is closed.
// The real commands run in an element of its own git: `node lib/own/versions.test.mjs`.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { drawingsInWords, hintOf, versionsOf } from '../site/drawings.mjs'
import { factsOf } from '../site/facts.mjs'
import { between, changesIn, nextAfter, starterVersions, withLists } from './versions.mjs'

const HOME = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), dirs = []
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
for (const k of Object.keys(process.env)) if (k.startsWith('GIT_')) delete process.env[k]

/** A newborn with its own git, and the commands of the starter in it. */
const element = () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'own-versions-')))
  dirs.push(root)
  for (const f of ['lib', 'scripts', 'own', 'guide', 'app', 'config', '.claude', 'OWN-SERVICE-PROPS', 'package.json', 'CLAUDE.md', '.gitignore', 'STARTER-VERSIONS.md']) cpSync(join(HOME, f), join(root, f), { recursive: true })
  rmSync(join(root, 'own'), { recursive: true }); for (const f of ['INSTRUCTION.md', 'tools/README.md', 'engines/README.md', 'versions/README.md', 'guide/README.md', 'skills/README.md']) { mkdirSync(dirname(join(root, 'own', f)), { recursive: true }); writeFileSync(join(root, 'own', f), '# here: a folder\n') }
  const put = (f, text) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text) }, read = (f) => readFileSync(join(root, f), 'utf8')
  put('own/versions/1.0.0.md', '---\nversion: 1.0.0\ndate: 2026-12-30\ntitle: An empty native element\ntools:\n---\n\n## What\n\nEmpty.\n\n## Why\n\nIt begins.\n\n## Proof\n\nNone.\n\n## The way back\n\nNone.\n')
  put('own/versions/registry.json', '{"1.0.0":{}}'); put('own/versions/own.json', '{"1.0.0":{}}')
  const git = (...a) => { const r = spawnSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@t.invalid', '-c', 'core.autocrlf=false', ...a], { encoding: 'utf8', windowsHide: true }); assert.equal(r.status, 0, r.stderr) }
  git('init', '-q'); git('add', '-A'); git('commit', '-q', '-m', 'born')
  const run = (...a) => { const r = spawnSync(process.execPath, [join(root, 'scripts/own.mjs'), ...a], { cwd: root, encoding: 'utf8', windowsHide: true }); return { ok: r.status === 0, said: r.stdout + r.stderr } }
  return {
    root, put, read, run, commit: () => { git('add', '-A'); git('commit', '-q', '-m', 'more') },
    /** The agent writes: words after every empty name, and the four parts. */
    words: (n, say = 'now it is so') => put(`own/versions/${n}.md`, read(`own/versions/${n}.md`).replace(/^(- \S+ \S+:)$/gm, `$1 ${say}`).replace(/^(## (?:What|Why|Proof|The way back))\n\n(?=\n|$)/gm, '$1\n\nWords.\n')),
  }
}
const PAGE = '---\nname: Home\nchanged: 2027-01-02\n---\nIt boils water.\n'

test('a newborn is green, and its first page without a version is red with the command that helps', () => {
  const e = element()
  assert.ok(e.run().ok)
  e.put('own/guide/index.md', PAGE)
  const { ok, said } = e.run()
  assert.equal(ok, false); assert.match(said, /no longer what version 1\.0\.0 says: added page \/\. .*own:version -- 1\.1\.0 /)
})

test('the command writes the names, words are owed, a committed version is closed', () => {
  const e = element()
  e.put('own/guide/index.md', PAGE); e.put('own/commands.json', JSON.stringify({ groups: [{ name: 'Mine', what: 'mine', commands: { boil: { what: 'Boils.', takes: 'x', gives: 'y' } } }] }))
  assert.ok(e.run('version', '1.1.0', 'The home page').ok)
  assert.match(e.read('own/versions/1.1.0.md'), /## What\n\n\n## Added\n\n- command boil:\n- page \/:\n\n## Why/)
  const empty = e.run(); assert.equal(empty.ok, false); assert.match(empty.said, /“Added” names page \/ and does not say in words/)
  e.words('1.1.0'); const whole = e.run(); assert.ok(whole.ok, whole.said)
  assert.match(e.read('own/index.mjs'), /"added":\["command boil: now it is so","page \/: now it is so"\]/)
  // still a draft: one more thing is named by the same command, and the words that are there stay
  e.put('own/refusals.json', '{"no_water":{"status":409,"whose":"asker","taken":false,"means":"No water.","todo":"Pour it."}}')
  assert.match(e.run().said, /does not say: added refusal no_water\. The same command once more/)
  assert.ok(e.run('version', '1.1.0', 'The home page').ok); assert.match(e.read('own/versions/1.1.0.md'), /- page \/: now it is so\n- refusal no_water:\n/)
  e.words('1.1.0'); assert.ok(e.run().ok); e.commit(); assert.ok(e.run().ok)
  // another day alone is no change; other words are; the page of the version that is out is not written again
  e.put('own/guide/index.md', PAGE.replace('01-02', '01-03')); assert.ok(e.run().ok)
  e.put('own/guide/index.md', PAGE.replace('water', 'milk')); assert.match(e.run().said, /1\.1\.0 says: changed page \/\. .*-- 1\.1\.1 /)
  rmSync(join(e.root, 'own/commands.json')); assert.match(e.run().said, /changed page \/, removed command boil\. .*-- 1\.2\.0 /)
  assert.ok(e.run('version', '1.2.0', 'Milk').ok); e.words('1.2.0'); assert.ok(e.run().ok)
  assert.deepEqual(Object.keys(JSON.parse(e.read('own/versions/own.json'))), ['1.1.0', '1.2.0'], 'the last two are kept')
  const shown = factsOf(e.root)['{{versions}}']()
  assert.match(shown, /^```versions\n1\.2\.0 \| .* \| Milk\.\n~ page \/ \| Now it is so\.\n- command boil \| Now it is so\.\n1\.1\.0 /); assert.doesNotMatch(shown, /hint/)
})

test('an element that had no such file is not judged, and its next version names only what it knows', () => {
  const e = element()
  rmSync(join(e.root, 'own/versions/own.json')); e.put('own/guide/index.md', PAGE); e.commit(); assert.ok(e.run().ok)
  assert.ok(e.run('version', '1.0.1', 'Nothing new').ok); assert.ok(existsSync(join(e.root, 'own/versions/own.json')))
  assert.doesNotMatch(e.read('own/versions/1.0.1.md'), /## Added/)
  e.words('1.0.1'); assert.match(e.run().said, /has no “## Added”, “## Changed” or “## Removed”/)
  e.put('own/versions/1.0.1.md', e.read('own/versions/1.0.1.md').replace('## Why', '## Changed\n\n- what the agent knows about the evening\n\n## Why')); const r = e.run(); assert.ok(r.ok, r.said)
  e.commit(); e.put('own/guide/index.md', PAGE.replace('water', 'milk')); assert.match(e.run().said, /changed page \//)
})

test('a newborn shows both halves: what every element has, and a hint in the place of its own', () => {
  const facts = factsOf(element().root)
  for (const k of ['{{own-skills}}', '{{own-commands}}']) assert.match(facts[k](), /^```hint\n[^|\n]+ \| [^\n]{40,}\n```$/, k)
  assert.match(facts['{{versions}}'](), /\n```hint\nThe next version \| /); assert.doesNotMatch(facts['{{commands}}'](), /hint/); assert.match(facts['{{commands}}'](), /own:version/)
  const first = starterVersions(readFileSync(join(HOME, 'STARTER-VERSIONS.md'), 'utf8'))[0]
  assert.match(facts['{{starter-versions}}'](), /closed to search engines/, 'a search engine stays one')
  assert.match(first.version, /^\d+\.\d+\.\d+$/); assert.ok(first.added.length + first.changed.length + first.removed.length); assert.ok(facts['{{starter-versions}}']().includes(`\n+  | `) || !first.added.length)
})

test('lines, lists and numbers', () => {
  assert.deepEqual(changesIn('- tool a/b: does it\n  and more: so\n- page /:\n- free: words'), [{ what: 'tool a/b', words: 'does it and more: so' }, { what: 'page /', words: '' }, { what: '', words: 'free: words' }])
  const d = between({ 'page /': '1', 'skill a': '1' }, { 'page /': '2', 'tool a/b': '1' })
  assert.deepEqual(d, { added: ['tool a/b'], changed: ['page /'], removed: ['skill a'] })
  assert.deepEqual([nextAfter('1.2.3', d), nextAfter('1.2.3', { ...d, added: [], removed: [] })], ['1.3.0', '1.2.4'])
  assert.equal(withLists('---\nx\n---\n\n## What\n\nW\n\n## Changed\n\n- page /old: gone by now\n- page /: new words\n- free\n\n## Why\n\nY\n', d), '---\nx\n---\n\n## What\n\nW\n\n## Added\n\n- tool a/b:\n\n## Changed\n\n- page /: new words\n- free\n\n## Removed\n\n- skill a:\n\n## Why\n\nY\n')
  const fence = '```versions\n1.1.0 | 2 January 2027 | More\n+ tool a/b | does it\n-  | the old page\n```'
  assert.deepEqual(versionsOf(fence.split('\n').slice(1, -1).join('\n'))[0].changes, [{ kind: 'Added', what: 'tool a/b', words: 'does it' }, { kind: 'Removed', what: '', words: 'the old page' }])
  assert.equal(drawingsInWords(fence), '- **1.1.0**, 2 January 2027. More\n  - Added tool a/b: does it\n  - Removed: the old page')
  assert.deepEqual(hintOf('The button | Where it is'), [{ title: 'The button', words: 'Where it is' }])
})
