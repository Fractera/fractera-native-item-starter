// The guard of the words of a page: a word that is not for a reader is red with what stands instead, and code, addresses and the head of a page are not judged.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { factsOf } from '../lib/site/facts.mjs'
import { oldDays, oldWords } from './check-site.mjs'

test('a page that speaks of a sheet is red, and the line names the word that stands instead', () => {
  const wrong = oldWords('Every tool has a sheet with its price.\n')
  assert.equal(wrong.length, 1)
  assert.match(wrong[0], /“sheet”.*description/)
})

test('the same page without the word is green', () => {
  assert.deepEqual(oldWords('Every tool has a description with its price.\n'), [])
})

test('code, an address and the head of a page are not judged; a search engine is one', () => {
  assert.deepEqual(oldWords('title: The sheet of a tool\nRun `npm run sheet`, then read [the list](/build/sheet).\n\n```json\n{ "caller": "blog" }\n```\n\nA search engine reads the page.\n'), [])
})

test('the page of the instruction says that a private part is there and prints none of its words', () => {
  const root = mkdtempSync(join(tmpdir(), 'told-')), page = (text) => { writeFileSync(join(root, 'own', 'INSTRUCTION.md'), text); return factsOf(root)['{{own-instruction}}']() }
  mkdirSync(join(root, 'own'))
  const shown = page('# Only this element\n\n## Who I am\n\nI boil water.\n\n<!-- private -->\nМарина сказала: «чайник — мой».\n<!-- /private -->\n\n## Evolution\n\nNone.\n')
  assert.ok(shown.includes('I boil water.') && shown.includes('A private part for the agent stands here.') && shown.includes('None.'), shown)
  assert.ok(!/[\u0400-\u04FF]|private -->/.test(shown), shown)
  assert.ok(!page('Before.\n<!-- private -->\nМарина\n').includes('Марина'), 'a mark that is not closed hides the rest')
  assert.ok(page('Марина\n').includes('Марина'), 'the control: without the marks everything is printed')
  rmSync(root, { recursive: true, force: true })
})

test('new words under an old day are red, for the pages an element answers for', () => {
  const now = Date.parse('2027-01-02T12:00:00Z'), page = (file, own, changed) => ({ file, own, changed })
  const pages = [page('own/guide/a.md', true, '2026-12-20'), page('own/guide/b.md', true, '2027-01-02'), page('own/guide/c.md', true, '2026-12-20'), page('guide/d.md', false, '2026-12-20')]
  const touched = ['own/guide/a.md', 'own/guide/b.md', 'guide/d.md']
  assert.deepEqual(oldDays(pages, touched, now).map((l) => l.split(':')[0]), ['own/guide/a.md'])
  assert.deepEqual(oldDays(pages, touched, now, true).map((l) => l.split(':')[0]), ['own/guide/a.md', 'guide/d.md'])
  assert.deepEqual(oldDays(pages, [], now), [])
})
