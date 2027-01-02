// The addresses of the site against the very pattern Next makes of them: a known one passes, a made-up one is led to the one 404.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { NO_PAGE, siteRewrites } from './addresses.mjs'
import { readPages, starterSite } from './pages.mjs'

const { getPathMatch } = createRequire(import.meta.url)('next/dist/shared/lib/router/utils/path-match')
/** Where an address is led: the first rewrite that takes it, or itself. */
const router = (root) => {
  const all = siteRewrites(root).map((r) => ({ to: r.destination, takes: getPathMatch(r.source, { strict: true, removeUnnamedParams: true, sensitive: true }) }))
  return (path) => all.find((r) => r.takes(path))?.to ?? path
}

// Whose site is open to search as a whole: the starter's, by its id or by the mark in the element's own words; no other.
const marked = mkdtempSync(join(tmpdir(), 'starter-site-'))
try {
  mkdirSync(join(marked, 'own', 'guide'), { recursive: true })
  const say = (words) => writeFileSync(join(marked, 'own', 'guide', 'site.json'), JSON.stringify(words))
  assert.equal(starterSite(marked, 'item'), true)
  assert.equal(starterSite(marked, 'cabc12'), false, 'an element with no words of its own')
  say({ install: { text: 'Install' } }); assert.equal(starterSite(marked, 'cabc12'), false, 'own words without the mark')
  say({ starterSite: 'yes' }); assert.equal(starterSite(marked, 'cabc12'), false, 'the mark is true and nothing else')
  say({ starterSite: true }); assert.equal(starterSite(marked, 'cabc12'), true)
} finally { rmSync(marked, { recursive: true, force: true }) }

const root = mkdtempSync(join(tmpdir(), 'addresses-'))
try {
  for (const d of ['guide/mail', 'guide/pictures', 'own/guide', 'own/prototypes/calm-blue']) mkdirSync(join(root, d), { recursive: true })
  for (const [f, name] of [['guide/index.md', 'Home'], ['guide/mail/index.md', 'Mail'], ['guide/mail/send-it.md', 'Send'], ['own/guide/prices.md', 'Prices']]) writeFileSync(join(root, f), `---\nname: ${name}\n---\nText`)
  writeFileSync(join(root, 'guide/pictures/a.b.png'), '')
  const to = router(root)
  for (const p of ['/', '/mail', '/mail/send-it', '/prices', '/copy/mail', '/snippet', '/pictures/a.b.png', '/pictures/new.webp', '/prototypes/calm-blue', '/api/health', '/api/callers/x/tools/y']) assert.equal(to(p), p, p)
  for (const [p, d] of [['/index.md', '/copy'], ['/mail/send-it/index.md', '/copy/mail/send-it'], ['/snippet.png', '/snippet'], ['/prices/snippet.png', '/snippet/prices']]) assert.equal(to(p), d, p)
  for (const p of ['/mai', '/mail2', '/mail/x', '/Mail', '/mail/send-it/x', '/x/index.md', '/mail/indexxmd', '/x/snippet.png', '/copy/x', '/snippet/x', '/pictures', '/picturesque', '/prototypes/z', '/wp-login.php', '/.env', '/apix']) assert.equal(to(p), NO_PAGE, p)
} finally { rmSync(root, { recursive: true, force: true }) }

const here = router()
for (const p of readPages()) assert.equal(here(p.path), p.path, p.path)
assert.ok(!readPages().some((p) => p.path === NO_PAGE), `${NO_PAGE} is kept empty: the site leads every unknown address there`)
console.log('✓ addresses: every page of the site is known, a made-up address meets the one 404')
