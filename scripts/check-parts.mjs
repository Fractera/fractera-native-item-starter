// EVERY PART OF EVERY PAGE STANDS ON THE BUILT SITE. The last step of `npm run build`; by hand: node scripts/check-parts.mjs
// The list of the parts is `lib/site/page-parts.mjs`, the same one the page is drawn by. This check reads no source of a page: it opens the HTML that
// was built and looks for each part of the list, once, in its place and with something in it. One part missing, and the build is red.
// The same for what nobody sees on the page: the head that a search engine and a messenger read says what the page says (`headLacks`).
//   check-site.mjs    the text of a page is whole and true        this one    the page a visitor gets has everything a page must have
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { factsOf } from '../lib/site/facts.mjs'
import { PARTS, partsOn } from '../lib/site/page-parts.mjs'
import { addressOn } from '../lib/site/own-address.mjs'
import { chapters, headingsOf, isLegal, partsOf, questionsOf, readPages } from '../lib/site/pages.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const LETTERS = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'", '&#39;': "'", '&nbsp;': ' ' }
/** The words of a piece of HTML, as a reader sees them. */
const said = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[#\w]+;/g, (e) => LETTERS[e] ?? e).replace(/\s+/g, ' ').trim()
const count = (html, sign) => (html.match(sign) ?? []).length
const links = (html) => [...html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)].map((m) => m[1].replaceAll('&amp;', '&'))

/** The parts of a page as they lie in its HTML: the name, the piece, its place. @param {string} html @returns {{ id: string, html: string, at: number }[]} */
export function partsIn(html) {
  return [...html.matchAll(/<(\w+)\b[^>]*?\sdata-part="([^"]+)"[^>]*>/g)].map((m) => {
    const tags = new RegExp(`<(/?)${m[1]}\\b[^>]*>`, 'g')
    tags.lastIndex = m.index
    let deep = 0
    for (let t = tags.exec(html); t; t = tags.exec(html)) {
      deep += t[1] ? -1 : 1
      if (deep === 0) return { id: m[2], html: html.slice(m.index, tags.lastIndex), at: m.index }
    }
    return { id: m[2], html: html.slice(m.index), at: m.index }
  })
}

/**
 * What each part must have in it: null when it is whole, else what it lacks. `scripts` is what the page carries for its islands.
 * @type {Record<string, (o: { html: string, page: any, pages: any[], repository: boolean, address: string, scripts: string }) => string | null>}
 */
const MEASURE = {
  menu: ({ html, pages }) => {
    const to = links(html), lost = pages.filter((p) => !isLegal(p) && !to.includes(p.path))
    if (lost.length) return `no link to ${lost.map((p) => p.path).join(', ')}`
    const panels = [...html.matchAll(/<button[^>]*data-slot="navigation-menu-trigger"[^>]*>([\s\S]*?)<\/button>/g)].map((m) => said(m[1])), most = chapters(pages).length
    return panels.length && panels.length <= most && panels.every(Boolean) ? null : 'no panels that open: a chapter is a trigger of the navigation menu'
  },
  crumbs: ({ html }) => (links(html).includes('/') ? null : 'no way back to the home'),
  road: ({ html, page }) => (count(html, /<li\b/g) >= page.road.length && page.road.length ? null : 'no steps'),
  heading: ({ html, page }) => (count(html, /<h1\b/g) === 1 && said(html) === page.heading ? null : 'no H1 with the question of the page'),
  kind: ({ html }) => (said(html) ? null : 'no words'),
  answer: ({ html, page }) => (page.answer && said(html) === page.answer.replace(/\s+/g, ' ') ? null : 'no answer'),
  changed: ({ html, page }) => (page.changed && html.includes(`="${page.changed}"`) ? null : 'no day'),
  buttons: ({ html, repository }) => (links(html).length >= (repository ? 2 : 1) ? null : 'a button is missing'),
  cover: ({ html }) => ((/<img[^>]*\salt="([^"]*)"/.exec(html)?.[1] ?? '').length >= 40 ? null : 'no picture with its words'),
  starter: ({ html }) => (count(html, /<h2\b/g) === 1 && said(html).length > 120 ? null : 'no words about the starter'),
  illustration: ({ html }) => {
    if (!/<figure\b/.test(html)) return 'no drawing and no picture'
    const words = said(/<figcaption\b[\s\S]*<\/figcaption>/.exec(html)?.[0] ?? '') || (/<img[^>]*\salt="([^"]*)"/.exec(html)?.[1] ?? '')
    return words.length > 40 ? null : 'nothing says in words what is seen'
  },
  contents: ({ html, page }) => { const steps = headingsOf(partsOf(page.body).main).filter((h) => h.level === 2); return steps.every((h) => links(html).includes(`#${h.id}`)) ? null : 'a step of the page is not in it' },
  body: ({ html, page }) => { const lost = headingsOf(partsOf(page.body).main).filter((h) => !html.includes(`id="${h.id}"`)); return lost.length ? `no heading «${lost[0].text}»` : said(html).length > 200 ? null : 'the text is empty' },
  short: ({ html }) => (count(html, /<h2\b/g) === 1 && said(html).length > 60 ? null : 'no words'),
  action: ({ html, repository }) => (count(html, /<h2\b/g) === 1 && links(html).length >= (repository ? 2 : 1) ? null : 'a button or the words are missing'),
  questions: ({ html, page }) => { const asked = questionsOf(page.body); return asked.length >= 3 && count(html, /<h3\b/g) === asked.length ? null : 'the questions are not all there' },
  ask: ({ html, address }) => {
    if (!/<textarea\b/.test(html)) return 'no field for a question'
    if (count(html, /<button\b/g) !== 6) return `${count(html, /<button\b/g)} ready questions, there are six`
    const to = links(html).find((h) => h.startsWith('https://www.google.com/search?')), asked = to && new URL(to).searchParams
    if (!asked || asked.get('udm') !== '50' || (asked.get('q') ?? '').length <= 60) return 'the button does not lead to the answers of Google'
    return (asked.get('q') ?? '').includes(address) ? null : `the question goes to Google without the address of this site, ${address}`
  },
  take: ({ html }) => (count(html, /<h2\b/g) === 1 && /<a\b(?=[^>]*\shref="\/llms-full\.txt")(?=[^>]*\sdownload="[^"]+\.txt")[^>]*>/.test(html) ? null : 'no button that downloads the whole guide'),
  next: ({ html }) => (links(html).length ? null : 'no page to read next'),
  foot: ({ html, pages }) => (pages.filter(isLegal).every((p) => links(html).includes(p.path)) && /Powered by Fractera/.test(html) ? null : 'a legal page or the mark of Fractera is missing'),
  // The round button draws itself after the first screen: in the HTML stands its place, and in the scripts of the page its words.
  corner: ({ scripts }) => (/\\?"corner\\?":\\?"[^"\\]{4,}/.test(scripts) ? null : 'the words of the round button did not come with the page'),
}

/** What one built page lacks, a line for each. @param {string} whole its HTML @param {{ page: any, pages: any[], repository: boolean, address: string }} o */
export function pageLacks(whole, { page, pages, repository, address }) {
  const scripts = (whole.match(/<script\b[\s\S]*?<\/script>/g) ?? []).join('\n'), html = whole.replace(/<script\b[\s\S]*?<\/script>/g, '')
  const here = partsIn(html), owed = partsOn(page), out = []
  for (const p of owed) {
    const found = here.filter((h) => h.id === p.id)
    if (found.length !== 1) { out.push(`${p.id} ${found.length ? `stands ${found.length} times` : 'is missing'}: ${p.what}`); continue }
    const lack = MEASURE[p.id] ? MEASURE[p.id]({ html: found[0].html, page, pages, repository, address, scripts }) : 'no measure in scripts/check-parts.mjs'
    if (lack) out.push(`${p.id}: ${lack}`)
  }
  const order = here.map((h) => h.id).filter((id) => owed.some((p) => p.id === id)).join(', '), right = owed.map((p) => p.id).join(', ')
  if (!out.length && order !== right) out.push(`the parts stand in another order: ${order}; the list says ${right}`)
  for (const h of here) if (!PARTS.some((p) => p.id === h.id)) out.push(`${h.id} is on the page and not on the list`)
  if (count(html, /<h1\b/g) !== 1) out.push(`the page has ${count(html, /<h1\b/g)} H1`)
  return out
}

const text = (s = '') => s.replace(/&[#\w]+;/g, (e) => LETTERS[e] ?? e)
/** What the head of a built page says otherwise than the page itself, a line for each. @param {string} html @param {any} page */
export function headLacks(html, page) {
  const head = html.slice(0, html.indexOf('<body') < 0 ? undefined : html.indexOf('<body')), out = [], tail = page.path === '/' ? '' : page.path
  const meta = (name) => text(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`).exec(head)?.[1])
  const facts = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])), of = (...kinds) => facts.find((f) => kinds.includes(f['@type']))
  const same = (where, is, should) => { if (is !== should) out.push(`${where} says «${is ?? ''}», the page says «${should}»`) }
  same('<title>', text(/<title>([^<]*)<\/title>/.exec(head)?.[1]), page.title)
  for (const name of ['og:title', 'twitter:title']) same(name, meta(name), page.title)
  if (page.answer) for (const name of ['description', 'og:description', 'twitter:description']) same(name, meta(name), page.answer)
  const shown = meta('og:image')
  if (!new RegExp(`${tail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/snippet\\.png\\?v=[0-9a-f]{10}$`).test(shown)) out.push(`og:image is «${shown}»: the picture of the link of this page, with the mark of what it is made of`)
  same('twitter:image', meta('twitter:image'), shown)
  // Without a permanent address a page gives a search engine nothing: there is no canonical and there are no facts.
  const address = text(/<link rel="canonical" href="([^"]*)"/.exec(head)?.[1])
  if (!address) return out
  if (!address.endsWith(tail)) out.push(`the canonical address is «${address}»`)
  same('og:url', meta('og:url'), address)
  const fact = of('Article', 'SoftwareApplication'), asked = questionsOf(page.body)
  if (!fact) return [...out, 'the facts for a search engine are not on the page']
  same('the picture in the facts', fact.image, shown)
  same('the description in the facts', fact.description, page.answer)
  if (fact['@type'] === 'Article') { same('the headline in the facts', fact.headline, page.heading); same('the day in the facts', fact.dateModified, page.changed ?? undefined) }
  same('the questions in the facts', (of('FAQPage')?.mainEntity ?? []).map((q) => `${q.name} ${q.acceptedAnswer.text}`).join(' '), asked.map((q) => `${q.question} ${q.answer}`).join(' '))
  return out
}

/** Every page of a build against the list. @param {string} root @param {string} dist */
export function siteLacks(root, dist) {
  const passport = JSON.parse(readFileSync(join(root, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), 'utf8'))
  const config = (() => { try { return JSON.parse(readFileSync(join(root, 'APP-CONFIG', 'app-config.json'), 'utf8')) } catch { return {} } })()
  const words = { '%NAME%': config.name || passport.name, '%SITE%': `${config.name || passport.name} Guide`, '{{analytics}}': '', ...factsOf(root) }
  const pages = readPages(root, words), out = [], address = addressOn(root, passport)
  for (const page of pages) {
    const file = join(root, dist, 'server', 'app', `${page.path === '/' ? 'index' : page.path.slice(1)}.html`)
    if (!existsSync(file)) { out.push(`${page.path}: the page was not built`); continue }
    const html = readFileSync(file, 'utf8')
    for (const lack of [...pageLacks(html, { page, pages, repository: Boolean(passport.repository), address }), ...headLacks(html, page)]) out.push(`${page.path}: ${lack}`)
  }
  return { pages: pages.length, lacks: out }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { pages, lacks } = siteLacks(ROOT, process.env.NEXT_DIST_DIR || '.next')
  if (lacks.length) { console.error(`✗ scripts/check-parts.mjs\nThe built pages have lost something (${lacks.length}):\n${lacks.map((l) => `  ${l}`).join('\n')}`); process.exit(1) }
  console.log(`check-parts: ${pages} built pages carry every part of the list, and their heads say what they say`)
}
