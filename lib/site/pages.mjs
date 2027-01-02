// THE PAGES OF THE SITE. A page is one Markdown file and its address is its place: `guide/requests/refusals.md` answers at
// `/requests/refusals`, `guide/index.md` at `/`. Two folders make one site: `guide/` comes with every native element and is renewed
// with the starter, `own/guide/` is written by this element alone; on the same address the element's own page wins. `guide/starter/` holds the
// words of the starter's own site: there they lie over the outlines of `guide/`, and no element ever shows them.
//
// The head of a page stands between two lines `---`, one `name: value` a line:
//   name      the word in the menu and in the crumbs          heading   the question the page answers, its H1
//   title     the line of a search result                     answer    one or two phrases that already answer; the description too
//   order     its place among its neighbours                  changed   the day the page was written or last changed
//   picture   file | what is seen on it                       next      addresses of the pages to read after it, by commas
//   cover     file | what is seen on it: the picture of the whole site, on the home and in the picture of its link; its object stands on the right
//   road      the steps of the road of one request, 1 to 6, that this page is about, by commas
//   search    `no` closes an own page to search engines and keeps it off the site map: a page about work that does not run yet
//   tells     the functions this page explains, `tool texts/count-words, service openai`: a function without its page stops the build (`lib/own/told.mjs`)
//   skeleton  `yes`: an outline, the headings of a page that is still to be written and a hint under each. Closed to search, without the parts of
//             a finished page (`page-parts.mjs`), and never counted as written (`check-site.mjs`)
//
// The name and the place of the six sections come from `sections.mjs`, whatever the head says.
//
// Two parts of the text have a place of their own on the screen and are written last: `## In short`, then `## Questions`.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { drawingsInWords } from './drawings.mjs'
import { sectionAt } from './sections.mjs'

export const FOLDERS = [{ dir: 'guide', own: false }, { dir: join('own', 'guide'), own: true }]
/** The words of the starter's own site. */
const STARTER = join('guide', 'starter')
export const PICTURES = 'pictures'
/** Pages from this order on are the legal ones: in the foot alone, closed to search. */
export const LEGAL = 900
const HEAD = /^---\n([\s\S]*?)\n---\n?/

/** The folder the common pages and the facts of the code are read from. The built server stands in its own copy of them (`next.config.ts`,
 *  outputFileTracingIncludes), so they speak of the version that runs. */
export const siteRoot = () => process.cwd()
/** The living folder of the element, where `own/guide/` is read from: its words and pictures reach the site with no build. */
export const ownRoot = () => process.env.ELEMENT_DIR?.trim() || siteRoot()

/**
 * Is this the site of the starter itself, open to search as a whole. The starter is known by the id `item` of its passport. The one element
 * that serves the starter's site on a server has an id of its own, so it says `"starterSite": true` in `own/guide/site.json`.
 */
export function starterSite(root, id) {
  if (id === 'item') return true
  const file = join(root, 'own', 'guide', 'site.json')
  return existsSync(file) && JSON.parse(readFileSync(file, 'utf8')).starterSite === true
}

/** The same question asked of a folder: the id is read from the passport that lies in it. */
export function starterIn(root) {
  try { return starterSite(root, JSON.parse(readFileSync(join(root, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), 'utf8')).id) } catch { return false }
}

/** A text without its Markdown marks: what a reader hears. */
export const plain = (text) => text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]{1,3}/g, '').trim()
/** The address of a heading inside its page. */
export const anchor = (text) => plain(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** The address of a block for the highlight of the core: its first words. The core reads letters and digits alone there. */
export const blockOf = (text) => anchor(text).replace(/-/g, '').slice(0, 24)

function files(root, dir, out = []) {
  const at = join(root, dir)
  if (!existsSync(at)) return out
  for (const e of readdirSync(at, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.name.startsWith('.') || e.name === 'README.md' || e.name === PICTURES) continue
    if (e.isDirectory() && join(dir, e.name) === STARTER) continue
    if (e.isDirectory()) files(root, join(dir, e.name), out)
    else if (e.name.endsWith('.md')) out.push(join(dir, e.name))
  }
  return out
}

export function parsePage(text) {
  const m = HEAD.exec(text)
  const head = {}
  for (const line of m ? m[1].split('\n') : []) {
    const at = line.indexOf(':')
    if (at > 0) head[line.slice(0, at).trim()] = line.slice(at + 1).trim()
  }
  return { head, body: (m ? text.slice(m[0].length) : text).trim() }
}

const addressOf = (dir, file) => relative(dir, file).split(sep).join('/').replace(/\.md$/, '').replace(/(^|\/)index$/, '')

/**
 * Every page of the site, in the order of the menu: a chapter, then its pages. `words` fill the empty places: `{ '%NAME%': 'Mail' }`; what is
 * a function is asked only when a page has its mark. `living` is the folder the own pages are read from, when it is not `root`: a new
 * ADDRESS there waits for the next build, because the addresses are fixed by it (`addresses.mjs`), and no page leads to it before.
 */
export function readPages(root = siteRoot(), words = {}, living = root) {
  const built = living === root ? null : new Set(FOLDERS.flatMap(({ dir }) => files(root, dir).map((file) => addressOf(dir, file))))
  const fill = (text) => Object.entries(words).reduce((t, [mark, word]) => (t.includes(mark) ? t.split(mark).join(typeof word === 'function' ? word() : word) : t), text)
  const byPath = new Map(), folders = starterIn(living) ? [FOLDERS[0], { dir: STARTER, own: false }, ...FOLDERS.slice(1)] : FOLDERS
  for (const { dir, own } of folders) for (const file of files(own ? living : root, dir)) {
    const inside = addressOf(dir, file)
    if (own && built && !built.has(inside)) continue
    const { head, body } = parsePage(fill(readFileSync(join(own ? living : root, file), 'utf8').replace(/\r\n/g, '\n')))
    const shot = (line = '') => { const [name, alt = ''] = line.split('|').map((s) => s.trim()); return name ? { file: name, alt } : null }
    const heading = head.heading || head.name || inside, section = sectionAt(`/${inside}`), skeleton = head.skeleton === 'yes'
    byPath.set(`/${inside}`, {
      path: `/${inside}`, file: file.split(sep).join('/'), own, heading, body,
      name: section?.name ?? (head.name || heading), title: head.title || heading, answer: head.answer || '',
      order: section?.order ?? (Number(head.order ?? 0) || 0), changed: head.changed || null, skeleton, closed: skeleton || (own && head.search === 'no'),
      picture: shot(head.picture), cover: shot(head.cover),
      next: (head.next ?? '').split(',').map((s) => s.trim()).filter(Boolean),
      tells: (head.tells ?? '').split(',').map((s) => s.trim()).filter(Boolean),
      road: (head.road ?? '').split(',').map(Number).filter((n) => n >= 1 && n <= 6),
    })
  }
  const all = [...byPath.values()]
  const chapterOf = (p) => byPath.get(`/${p.path.split('/')[1] ?? ''}`) ?? p
  return all.sort((a, b) => {
    const [x, y] = [chapterOf(a), chapterOf(b)]
    if (x !== y) return x.order - y.order || x.path.localeCompare(y.path)
    return a.path.split('/').length - b.path.split('/').length || a.order - b.order || a.path.localeCompare(b.path)
  })
}

export const pageAt = (path, pages = readPages()) => pages.find((p) => p.path === path) ?? null

export const isLegal = (page) => page.order >= LEGAL

/** The chapters of the menu, each with its pages: `/how-it-works` and everything under it. The home and the legal pages stand apart. */
export function chapters(pages = readPages()) {
  return pages
    .filter((p) => p.path !== '/' && p.path.split('/').length === 2 && !isLegal(p))
    .map((p) => ({ page: p, pages: pages.filter((q) => q.path.startsWith(`${p.path}/`)) }))
}

/** The text of a page in its places: `lead`, the drawing it begins with, before its first heading; the body; «In short»; «Questions». */
export function partsOf(body) {
  const cut = (name) => {
    const m = new RegExp(`^## ${name}\\s*$`, 'm').exec(body)
    if (!m) return ''
    return body.slice(m.index).split('\n').slice(1).join('\n').split(/^## /m)[0].trim()
  }
  const at = body.search(/^## (In short|Questions)\s*$/m)
  const text = (at < 0 ? body : body.slice(0, at)).trim(), lead = /^```\w+\n[\s\S]*?\n```(?=\s|$)/.exec(text)?.[0] ?? ''
  return { lead, main: text.slice(lead.length).trim(), short: cut('In short'), questions: cut('Questions') }
}

/** The way from the home to this page. */
export const partNamed = (page, heading) => page.body.split(/^## /m).find((s) => s.startsWith(`${heading}\n`))?.slice(heading.length).trim() ?? ''

/** The pictures a page shows, with their words. */
export const picturesOn = (page) => [
  ...(page.cover ? [page.cover] : []),
  ...(page.picture ? [page.picture] : []),
  ...[...page.body.matchAll(/!\[([^\]]*)\]\(\/pictures\/([^)\s]+)\)/g)].map((m) => ({ alt: m[1], file: m[2] })),
]

/** The pictures as the running site shows them. */
export const sitePictures = () => pictures(siteRoot(), ownRoot())

export function crumbs(page, pages = readPages()) {
  const parts = page.path.split('/').filter(Boolean)
  return parts.slice(0, -1).map((_, i) => pageAt(`/${parts.slice(0, i + 1).join('/')}`, pages)).filter(Boolean)
}

/** The headings of a text with their addresses: h2 is a step, h3 a variant, h4 a rare case. */
export function headingsOf(body) {
  const out = []
  let code = false
  for (const line of body.split('\n')) {
    if (line.startsWith('```')) code = !code
    const m = code ? null : /^(#{2,4})\s+(.+?)\s*$/.exec(line)
    if (m) out.push({ level: m[1].length, text: plain(m[2]), id: anchor(m[2]) })
  }
  return out
}

/** The questions of a page (its part «## Questions»): what a search and an agent take as questions and answers. `answer` is plain words,
 * `text` is the same answer with its links and its code, as the page draws it. */
export function questionsOf(body) {
  const at = body.search(/^## Questions\s*$/m)
  if (at < 0) return []
  const part = body.slice(at).split('\n').slice(1).join('\n').split(/^## /m)[0]
  return part.split(/^### /m).slice(1).map((s) => {
    const [question, ...rest] = s.split('\n')
    return { question: plain(question), answer: plain(rest.join(' ').replace(/\s+/g, ' ')), text: rest.join('\n').trim() }
  })
}

/** The machine copy of a page: the same words as Markdown, with full addresses. */
export function pageAsText(page, site, pages = readPages()) {
  const full = (text) => text.replace(/\]\(\/(?!\/)/g, `](${site}/`)
  const next = page.next.map((path) => pageAt(path, pages)).filter(Boolean)
  return [
    `# ${page.heading}`, '', page.answer, '',
    ...(page.cover ? [`![${page.cover.alt}](${site}/${PICTURES}/${page.cover.file})`, ''] : []),
    ...(page.picture ? [`![${page.picture.alt}](${site}/${PICTURES}/${page.picture.file})`, ''] : []),
    full(drawingsInWords(page.body)), '',
    ...(next.length ? ['## Read next', '', ...next.map((p) => `- [${p.name}](${site}${p.path}): ${p.answer}`), ''] : []),
    ...(page.changed ? [`Changed: ${page.changed}`, ''] : []),
  ].join('\n')
}

/** The pictures of both folders: name → file; the element's own picture wins. */
export function pictures(root = siteRoot(), living = root) {
  const out = new Map()
  const walk = (at, base) => {
    if (!existsSync(at)) return
    for (const e of readdirSync(at, { withFileTypes: true })) {
      if (e.isDirectory()) walk(join(at, e.name), `${base}${e.name}/`)
      else if (/\.(svg|png|webp|jpg)$/.test(e.name)) out.set(`${base}${e.name}`, join(at, e.name))
    }
  }
  for (const { dir, own } of FOLDERS) walk(join(own ? living : root, dir, PICTURES), '')
  return out
}
