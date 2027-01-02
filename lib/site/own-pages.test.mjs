// The element's own pages and pictures come from its living folder, and a screen stands beside its notes.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ReactMarkdown from 'react-markdown'
import { pictures, readPages } from './pages.mjs'
import { screensIn, screensTogether } from './screens.mjs'

const base = mkdtempSync(join(tmpdir(), 'own-pages-')), built = join(base, 'built'), living = join(base, 'living')
const put = (root, file, text) => { mkdirSync(join(root, file, '..'), { recursive: true }); writeFileSync(join(root, file), text) }
const page = (name, text, more = '') => `---\nname: ${name}\n${more}---\n${text}`
try {
  for (const root of [built, living]) { put(root, 'guide/index.md', page('Home', `common of ${root === built ? 'the build' : 'the folder'}`)); put(root, 'guide/pictures/a.webp', '') }
  put(built, 'own/guide/prices.md', page('Prices', 'old words')); put(living, 'own/guide/prices.md', page('Prices', 'new words', 'search: no\n'))
  put(living, 'own/guide/later.md', page('Later', 'a new address')); put(built, 'own/guide/gone.md', page('Gone', 'taken away'))
  put(living, 'own/guide/pictures/new.webp', '')
  const site = readPages(built, {}, living), at = (path) => site.find((p) => p.path === path)
  assert.equal(at('/prices').body, 'new words', 'the own words of the folder, with no build')
  assert.equal(at('/').body, 'common of the build', 'a common page speaks of the version that runs')
  assert.equal(at('/later'), undefined, 'a new address waits for the build')
  assert.equal(at('/gone'), undefined, 'a page taken away is gone')
  assert.equal(at('/prices').closed, true); assert.equal(at('/').closed, false)
  assert.ok(readPages(living).some((p) => p.path === '/later'), 'the build itself sees every page of the folder')
  put(living, 'own/guide/index.md', page('Own home', 'own home'))
  assert.equal(readPages(built, {}, living).find((p) => p.path === '/').body, 'own home', 'an own page over a common one needs no new address')
  assert.deepEqual([...pictures(built, living).keys()].sort(), ['a.webp', 'new.webp'])
  assert.deepEqual([...pictures(built).keys()], ['a.webp'])
} finally { rmSync(base, { recursive: true, force: true }) }

const html = (text) => renderToStaticMarkup(createElement(ReactMarkdown, { remarkPlugins: [screensTogether] }, text))
const NOTES = '![A chat](/pictures/a.webp)\n\n1. **Hello.** Write it.\n2. **The answer.** Read it.\n'
const drawn = html(`Before.\n\n${NOTES}\nAfter.`)
assert.match(drawn, /<p>Before\.<\/p>\s*<figure><img[^>]*alt="A chat"[^>]*\/?>\s*<ol data-notes="2">[\s\S]*<li data-note="1">[\s\S]*<li data-note="2">[\s\S]*<\/ol><\/figure>\s*<p>After\.<\/p>/)
for (const text of ['![A chat](/pictures/a.webp)\n\nWords.\n\n1. **Hello.** Write it.', '![A chat](/pictures/a.webp)\n\n1. Hello.\n2. The answer.', '![A chat](/pictures/a.webp)\n\n- **Hello.** Write it.']) assert.doesNotMatch(html(text), /<figure/, text)
assert.deepEqual(screensIn(NOTES), [{ file: 'a.webp', notes: ['1. **Hello.** Write it.', '2. **The answer.** Read it.'] }])
console.log('✓ own pages: words and pictures of the living folder, a new address waits for the build, a screen stands beside its notes')
