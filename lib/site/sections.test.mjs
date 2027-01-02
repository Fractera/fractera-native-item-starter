// The map of a site: an element that works owes every section, one that is being built is only told; an element shows outlines and never
// the words of the starter; a page that moved is found at its old address; an address without words is red.
import assert from 'node:assert/strict'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { mapOf, siteWrong } from '../../scripts/check-site.mjs'
import { siteRedirects } from './addresses.mjs'
import { partsOn } from './page-parts.mjs'
import { chapters, pageAt, readPages } from './pages.mjs'
import { routesOn } from './routes.mjs'
import { SECTIONS } from './sections.mjs'

const { getPathMatch } = createRequire(import.meta.url)('next/dist/shared/lib/router/utils/path-match')
const HERE = process.cwd(), base = mkdtempSync(join(tmpdir(), 'sections-'))
const passport = JSON.parse(readFileSync(join(HERE, 'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json'), 'utf8'))
/** An element born of this starter: the common part as it is, another id, nothing of its own. */
const born = (name) => {
  const root = join(base, name)
  for (const d of ['guide', 'app', 'lib', 'config', '.claude', 'OWN-SERVICE-PROPS', 'scripts/registry.json', 'package.json', 'CLAUDE.md', '.gitignore']) cpSync(join(HERE, d), join(root, d), { recursive: true })
  writeFileSync(join(root, 'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json'), JSON.stringify({ ...passport, id: 'cabc12' }))
  const put = (file, text) => { mkdirSync(join(root, file, '..'), { recursive: true }); writeFileSync(join(root, file), text) }
  put('own/INSTRUCTION.md', '# Only this element\n\n## Who I am\n\nI boil water.\n')
  return { root, put, tool: () => { put('own/tools/water/group.json', '{"what":"boils water"}'); put('own/tools/water/boil/tool.json', '{"version":"1.0.0","what":"boils water","engines":[]}') } }
}
const WORDS = Array(50).fill('word').join(' ')
/** A page that tells the one tool of this element. */
const TELLS = 'tells: tool water/boil\n'
const page = (text, head = '') => `---\nheading: A question\nanswer: An answer\nchanged: 2027-01-02\n${head}---\n${text}\n`
const SCREEN = '![The settings of the kettle](/pictures/a.webp)\n\n1. **The switch.** Press it once.\n', CALL = '```exchange\nThe app asks\nGET /api/health\n---\nIt works\n200\n{}\n```\n'
const lacks = (root) => mapOf(root).lacks.map((l) => /\((\/[^)]*)\)/.exec(l)?.[1] ?? l)
try {
  // a newborn: nothing is owed, four sections are named
  const a = born('a')
  assert.deepEqual([mapOf(a.root).owed, lacks(a.root)], [false, ['/', '/how-it-works', '/set-up', '/cases']])
  // a newborn: four outlines, closed to a search, without the parts of a finished page; the starter's own site has its words at the same four addresses
  const starter = join(base, 'starter'); cpSync(a.root, starter, { recursive: true }); writeFileSync(join(starter, 'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json'), JSON.stringify({ ...passport, id: 'item' }))
  for (const path of ['/', '/how-it-works', '/set-up', '/cases']) {
    const [mine, its] = [a.root, starter].map((root) => pageAt(path, readPages(root)))
    assert.deepEqual([mine.skeleton, mine.closed, its.skeleton, its.closed], [true, true, false, false], path)
    assert.ok(its.file.startsWith('guide/starter/') && mine.body.includes('```hint'), path); assert.notEqual(mine.heading, its.heading)
    assert.deepEqual(partsOn(mine).map((p) => p.id).filter((id) => ['cover', 'starter', 'illustration', 'short', 'questions', 'changed'].includes(id)), [], path)
  }
  assert.ok(!readPages(a.root).some((p) => p.path.startsWith('/starter') || p.file.includes('guide/starter')), 'the words of the starter are at no address of an element')
  assert.deepEqual(siteWrong(a.root).filter((w) => /^guide\/(index|how-it-works|set-up|cases)\.md/.test(w)), [], 'the outlines themselves are whole')
  // no common page leads to a page that only the starter has, and every address of the common part has its words
  assert.deepEqual(siteWrong(a.root).filter((w) => /leads to no page|there is no such page|has no words for the page Routes|there is no heading/.test(w)), [])

  // it works: a home open to a search and a tool. A home alone owes nothing; a tool owes its page and the home also while the site is closed
  a.put('own/guide/index.md', page(WORDS)); assert.equal(mapOf(a.root).owed, false, 'a home without a tool')
  a.tool(); assert.equal(mapOf(a.root).owed, true)
  assert.deepEqual(lacks(a.root).slice(0, 3), ['/how-it-works', '/set-up', '/cases']); assert.match(mapOf(a.root).due.join(), /tool water\/boil is there and no page tells it/)
  a.put('own/guide/index.md', page(WORDS, 'search: no\n')); assert.equal(mapOf(a.root).owed, false, 'a home closed to a search: the element is being built'); assert.deepEqual(mapOf(a.root).due.map((l) => /\((\/[^)]*)\)/.exec(l)?.[1] ?? l.split(' is there')[0]), ['/how-it-works', 'tool water/boil'])
  a.put('own/guide/index.md', page(WORDS))
  for (const s of ['set-up', 'cases']) a.put(`own/guide/${s}.md`, page(WORDS))
  // a function that is told and not shown; a screen without its notes is no screen; a real request is enough
  a.put('own/guide/how-it-works.md', page(WORDS, TELLS)); assert.match(mapOf(a.root).lacks.join(), /^own\/guide\/how-it-works\.md: a function is told and not shown/)
  a.put('own/guide/how-it-works.md', page(`${WORDS}\n\n![The settings of the kettle](/pictures/a.webp)`, TELLS)); assert.equal(mapOf(a.root).lacks.length, 1)
  for (const shown of [SCREEN, CALL]) { a.put('own/guide/how-it-works.md', page(`${WORDS}\n\n${shown}`, TELLS)); assert.deepEqual(mapOf(a.root), { owed: true, due: [], lacks: [] }) }
  // the line of an outline left in a page that is written: it still counts as not written, and the message says why
  a.put('own/guide/cases.md', page(WORDS, 'skeleton: yes\n')); assert.match(mapOf(a.root).lacks.join(), /“Cases”.*take the line “skeleton: yes” out of own\/guide\/cases\.md/); a.put('own/guide/cases.md', page(WORDS))
  // many functions, each on a page of its own: every one is looked at, the first page may only lead to them
  a.put('own/guide/how-it-works.md', page('Two functions.')); a.put('own/guide/how-it-works/on.md', page(SCREEN, TELLS)); a.put('own/guide/how-it-works/off.md', page(WORDS))
  assert.match(mapOf(a.root).lacks.join(), /^own\/guide\/how-it-works\/off\.md/)
  // a section of three words, and one hidden from a search beside an open home
  a.put('own/guide/how-it-works/off.md', page(SCREEN)); a.put('own/guide/cases.md', page('Coming.')); a.put('own/guide/set-up.md', page(WORDS, 'search: no\n'))
  assert.deepEqual(lacks(a.root), ['/set-up', '/cases'])

  // the menu: the six in their order, under their own names whatever the page says, a chapter of the element's own between them
  a.put('own/guide/prices.md', page(WORDS, 'name: Prices\norder: 450\n')); a.put('own/guide/set-up.md', page(WORDS, 'name: Connect it\norder: 5\n'))
  assert.deepEqual(chapters(readPages(a.root)).map((c) => c.page.name), ['How it works', 'Install', 'Set up', 'Cases', 'Prices', 'Under the hood'])
  assert.equal(readPages(a.root)[0].name, SECTIONS[0].name)

  // the old addresses: every one leads to a page that is there; an own page at an old address goes before its redirect
  const b = born('b'), at = (root, path) => siteRedirects(root).map((r) => ({ ...r, takes: getPathMatch(r.source, { strict: true, removeUnnamedParams: true, sensitive: true }) })).find((r) => r.takes(path)), moved = JSON.parse(readFileSync(join(b.root, 'guide/moved.json'), 'utf8'))
  for (const [from, to] of Object.entries(moved)) { assert.equal(at(b.root, from)?.destination, to, from); assert.ok(pageAt(to, readPages(b.root)), to) }
  assert.equal(at(b.root, '/build/add-a-tool/index.md').destination, '/under-the-hood/add-a-tool/index.md')
  assert.equal(at(b.root, '/build/add-a-toolx'), undefined)
  assert.deepEqual([at(b.root, '/how-it-works'), at(b.root, '/build').permanent], [undefined, true])
  b.put('own/guide/build.md', page(WORDS))
  assert.deepEqual([at(b.root, '/how-it-works/long-work')?.destination === '/under-the-hood/long-work' ? undefined : 'lost', at(b.root, '/build'), at(b.root, '/how-it-works/refusals')?.destination], [undefined, undefined, '/under-the-hood/refusals'])

  // the routes: the element's own stand first and say what they are; a common one without words is red
  b.put('own/addresses/old.mjs', '// @api give the old answer to the old app\nexport const POST = {}\n'); b.put('own/addresses/older.mjs', 'export const GET = {}\n'); b.put('own/addresses/old.test.mjs', '')
  assert.deepEqual(routesOn(b.root).filter((r) => r.group === 'Only in this element').map((r) => [r.at, r.methods.join(), r.words]), [['/api/old', 'POST', 'give the old answer to the old app'], ['/api/older', 'GET', 'answer at an address that apps knew before the tools']])
  assert.ok(routesOn(b.root).some((r) => r.at === '/api/callers/<app>/tools/<group>/<tool>' && r.methods.join() === 'GET,POST'))
  b.put('app/api/health/route.ts', 'export const GET = () => null\n'); assert.match(siteWrong(b.root).join('\n'), /app\/api\/health\/route\.ts: the address \/api\/health has no words/)
} finally { rmSync(base, { recursive: true, force: true }) }
console.log('✓ sections: a working element owes all six, a newborn is only told; a newborn shows outlines and the starter its own pages; the old addresses lead to the new ones; every address has its words')
