// The guard of the parts of a page: a whole page is green, and every part taken out, one by one, is red. So is one that is empty, doubled or out of place.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PARTS, partsOn } from '../lib/site/page-parts.mjs'
import { headLacks, pageLacks } from './check-parts.mjs'

const LONG = 'A native element does one kind of work for all your apps, and every request ends with a result or with a reason. '.repeat(3)
const BODY = `\`\`\`compare\nBefore\na, b -> x\n---\nAfter\na, b -> hub -> x\n---\nwords\n\`\`\`\n\n## One step\n\n${LONG}\n\n## Another step\n\n${LONG}\n\n## In short\n\n- ${LONG}\n\n## Questions\n\n### Who?\n\nYou.\n\n### When?\n\nNow.\n\n### Why?\n\nSo.`
const page = (path, more = {}) => ({ path, name: `Page ${path}`, heading: `What is ${path}?`, answer: 'It is a page.', order: 1, changed: '2026-12-30', picture: null, next: [], road: [1, 2], body: BODY, ...more })
const HOME = page('/', { road: [] }), CHAPTER = page('/work'), INNER = page('/work/keys'), LAW = page('/privacy', { order: 900, road: [], answer: '', body: `## One\n\n${LONG}\n\n## Two\n\n${LONG}` })
const pages = [HOME, CHAPTER, INNER, LAW], a = (href) => `<a class="x" href="${href}">word</a>`

/** A page as it is built, part by part. */
const DRAWN = {
  menu: () => `<header data-part="menu"><button data-slot="navigation-menu-trigger">Page /work<svg></svg></button><div>${a('/')}${a('/work')}${a('/work/keys')}</div></header>`,
  crumbs: () => a('/'), road: () => '<ol><li>1</li><li>2</li></ol>', heading: (p) => `<h1>${p.heading}</h1>`, kind: () => '<p>Guide</p>', answer: (p) => `<p>${p.answer}</p>`,
  changed: (p) => `<time dateTime="${p.changed}">30 December</time>`, buttons: () => a('https://a.b') + a('https://c.d'), cover: () => `<figure><img src="/a.webp" alt="${LONG}"></figure>`, starter: () => `<h2>This is a starter</h2><p>${LONG}</p>`,
  illustration: () => `<figure><div>a b x</div><figcaption>${LONG}</figcaption></figure>`, contents: () => a('#one-step') + a('#another-step') + a('#one') + a('#two'),
  body: () => `<div><h2 id="one-step">One step</h2><h2 id="another-step">Another step</h2><h2 id="one">One</h2><h2 id="two">Two</h2><p>${LONG}</p></div>`,
  short: () => `<h2>In short</h2><p>${LONG}</p>`, action: () => `<h2>Try it</h2>${a('https://a.b')}${a('https://c.d')}`, questions: () => '<h2>Questions</h2><h3>Who?</h3><h3>When?</h3><h3>Why?</h3>',
  ask: () => `<textarea></textarea>${'<button>q</button>'.repeat(6)}${a(`https://www.google.com/search?udm=50&amp;q=${'word+'.repeat(20)}x.fractera.ai`)}`, take: () => '<h2>Or ask your own AI</h2><a download="x-guide.txt" href="/llms-full.txt">Download</a>', next: () => a('/work'),
  foot: () => `<footer data-part="foot">${a('/privacy')}<div>Powered by Fractera</div></footer>`, corner: () => '<div data-part="corner"></div>',
}
const piece = (p, id) => (['menu', 'foot', 'corner'].includes(id) ? DRAWN[id](p) : `<div data-part="${id}">${DRAWN[id](p)}</div>`)
const SCRIPT = '<script>self.push("{\\"corner\\":\\"Not clear? Ask\\",\\"x\\":\\"data-part=\\"}")</script>'
const built = (p, ids = partsOn(p).map((x) => x.id)) => `<body>${ids.map((id) => piece(p, id)).join('')}${SCRIPT}</body>`
const lacks = (html, p) => pageLacks(html, { page: p, pages, repository: true, address: 'x.fractera.ai' })

test('a whole page of every kind is green', () => { for (const p of pages) assert.deepEqual(lacks(built(p), p), [], p.path) })
test('every part on the list has its drawing in this test', () => assert.deepEqual(PARTS.map((p) => p.id).filter((id) => !DRAWN[id]), []))
test('what the owner named is owed by the home whatever its text says', () => {
  const bare = partsOn({ ...HOME, body: '', answer: '' }).map((p) => p.id)
  for (const id of ['menu', 'heading', 'answer', 'changed', 'buttons', 'cover', 'starter', 'illustration', 'body', 'short', 'action', 'questions', 'ask', 'take', 'next', 'foot', 'corner']) assert.ok(bare.includes(id), id)
})
for (const p of pages) for (const { id } of partsOn(p)) test(`${p.path} without «${id}» is red`, () => {
  assert.match(lacks(built(p).replace(piece(p, id), ''), p).join('\n'), new RegExp(`^${id} is missing`, 'm'))
})
for (const { id } of partsOn(HOME)) test(`the home with an empty «${id}» is red`, () => {
  const tag = { menu: 'header', foot: 'footer' }[id] ?? 'div', empty = `<${tag} data-part="${id}"></${tag}>`
  const html = id === 'corner' ? built(HOME).replace(SCRIPT, '') : built(HOME).replace(piece(HOME, id), empty)
  assert.match(lacks(html, HOME).join('\n'), new RegExp(`^${id}: `, 'm'))
})
test('a question that goes to Google without the address of the site is red', () => assert.match(lacks(built(HOME).replace('x.fractera.ai', 'fractera.ai'), HOME).join(), /ask: the question goes to Google without the address/))
test('a part that stands twice is red', () => assert.match(lacks(built(HOME) + piece(HOME, 'ask'), HOME).join(), /ask stands 2 times/))
test('another order is red', () => {
  const ids = partsOn(HOME).map((x) => x.id), at = ids.indexOf('ask')
  ids.splice(at, 2, 'take', 'ask')
  assert.match(lacks(built(HOME, ids), HOME).join(), /another order/)
})
test('a part nobody listed is red', () => assert.match(lacks(`${built(HOME)}<div data-part="banner">x</div>`, HOME).join(), /banner is on the page and not on the list/))
test('a page that lost one link in the menu is red', () => assert.match(lacks(built(HOME).replace(a('/work/keys'), ''), HOME).join(), /menu: no link to \/work\/keys/))
test('a head of plain links is red', () => assert.match(lacks(built(HOME).replace('data-slot="navigation-menu-trigger"', ''), HOME).join(), /menu: no panels that open/))

/** The head of a page as it is built: what a search engine and a messenger read. */
const SITE = 'https://x.dev', TITLED = { ...CHAPTER, title: 'Work & keys' }
const head = (p, { title = p.title, answer = p.answer, image = `${SITE}${p.path}/snippet.png?v=0123456789`, day = p.changed, who = 'You.' } = {}) => {
  const t = title.replace('&', '&amp;'), fact = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`
  return `<head><title>${t}</title><meta name="description" content="${answer}"/><link rel="canonical" href="${SITE}${p.path}"/><meta property="og:title" content="${t}"/><meta property="og:description" content="${answer}"/><meta property="og:url" content="${SITE}${p.path}"/><meta property="og:image" content="${image}"/><meta name="twitter:title" content="${t}"/><meta name="twitter:description" content="${answer}"/><meta name="twitter:image" content="${image}"/></head><body>${fact({ '@type': 'Article', headline: p.heading, description: p.answer, image: `${SITE}${p.path}/snippet.png?v=0123456789`, dateModified: day })}${fact({ '@type': 'FAQPage', mainEntity: [['Who?', who], ['When?', 'Now.'], ['Why?', 'So.']].map(([name, text]) => ({ name, acceptedAnswer: { text } })) })}</body>`
}
test('a head that says what its page says is green', () => assert.deepEqual(headLacks(head(TITLED), TITLED), []))
for (const [what, more, line] of [
  ['an old title', { title: 'Old' }, /<title> says «Old»/], ['an old description', { answer: 'Old.' }, /og:description says «Old\.»/],
  ['a picture with no mark', { image: `${SITE}/work/snippet.png` }, /og:image is/], ['the picture of another page', { image: `${SITE}/snippet.png?v=0123456789` }, /og:image is/],
  ['an old day', { day: '2026-01-01' }, /the day in the facts/], ['an old answer to a question', { who: 'Nobody.' }, /the questions in the facts/],
]) test(`a head with ${what} is red`, () => assert.match(headLacks(head(TITLED, more), TITLED).join('\n'), line))
