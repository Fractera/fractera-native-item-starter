// node scripts/public-face.test.mjs: what a visitor of the site meets. The guide and nothing else: no sign-in, no cabinet, and the mark of
// Fractera stands once and last on every page. The screens are read as text; each rule is broken once on a copy, to see that it is held.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = join(import.meta.dirname, '..')
const MARK = /<a href="https:\/\/github\.com\/Fractera\/web4-node-starter-kit"[^>]*>\s*Powered by Fractera\s*<\/a>/

function screens(dir, out = {}) {
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    if (e.isDirectory()) screens(`${dir}/${e.name}`, out)
    else if (e.name.endsWith('.tsx')) out[`${dir}/${e.name}`] = readFileSync(join(ROOT, dir, e.name), 'utf8').replace(/\r\n/g, '\n')
  }
  return out
}
const code = (s) => s.replace(/\r\n/g, '\n').replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')

/** What is wrong with the public face, a line for each. */
function faceWrong(files) {
  const out = [], all = Object.entries(files).map(([name, text]) => [name, code(text)])
  for (const [name, text] of all) if (/sign[ -]?in\b|log[ -]?in\b|\/api\/me\b|my account/i.test(text)) out.push(`${name}: a visitor is asked to sign in`)
  const marks = all.flatMap(([name, text]) => [...text.matchAll(/Powered by Fractera/g)].map(() => name))
  if (marks.length !== 1 || marks[0] !== 'components/site/frame.tsx') out.push(`the mark of Fractera stands in ${marks.join(', ') || 'no file'}, its place is the frame, once`)
  const frame = code(files['components/site/frame.tsx'] ?? '')
  if (!MARK.test(frame)) out.push('the mark of Fractera is changed')
  if (!/<FracteraMark \/>\s*<\/footer>/.test(frame)) out.push('the mark is not the last line of the foot')
  // whatever draws a page ends with the foot: after it only the facts for a search, which nobody sees
  for (const name of ['components/site/guide-page.tsx', 'app/not-found.tsx']) {
    const after = code(files[name] ?? '').split(/<SiteFoot [^>]*\/>/)
    if (after.length !== 2) out.push(`${name}: the foot is drawn ${after.length - 1} times`)
    else if (/<(?!\/|script\b)[A-Za-z]/.test(after[1].replace(/=> <script/g, '=> ').replace(/\{facts\([\s\S]*?\/>\)\}/, ''))) out.push(`${name}: something stands under the foot`)
  }
  return out
}

const live = { ...screens('app'), ...screens('components/site') }
let n = 0
const t = (name, fn) => { fn(); n++; console.log(`  ✓ ${name}`) }
const broken = (file, from, to) => { assert.ok(live[file].includes(from), `${file} has no «${from}»`); return { ...live, [file]: live[file].replace(from, to) } }

t('the site of this element is right', () => assert.deepEqual(faceWrong(live), []))
t('a sign-in on a page is found', () => assert.match(faceWrong(broken('components/site/frame.tsx', '<CookieSettings />}', '<CookieSettings />} <a href="/login">Sign in</a>')).join(), /asked to sign in/))
t('a mark that is gone is found', () => assert.match(faceWrong(broken('components/site/frame.tsx', '      <FracteraMark />\n', '')).join(), /not the last line/))
t('a mark with another address is found', () => assert.match(faceWrong(broken('components/site/frame.tsx', 'web4-node-starter-kit"', 'elsewhere"')).join(), /is changed/))
t('a second mark is found', () => assert.match(faceWrong(broken('app/not-found.tsx', 'There is no such page</H1>', 'Powered by Fractera</H1>')).join(), /once/))
t('something under the foot is found', () => assert.match(faceWrong(broken('app/not-found.tsx', 'frame={frame} />', 'frame={frame} />\n      <p>One more line</p>')).join(), /under the foot/))
console.log(`public-face: ${n} passed`)
