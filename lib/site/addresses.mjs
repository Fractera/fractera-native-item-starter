// WHICH ADDRESSES THE SITE HAS, for `next.config.ts`. Pages, their copies, the pictures of their links and the designs on trial are built beforehand,
// and an address outside of them is led to ONE page that does not exist: a real 404, kept once.
//
// 🔒 The routes behind them carry `dynamicParams = true`. With `false`, Next 16 throws a page away at the first change of settings and never
// draws it again: every address answered «There is no such page» until the server started anew. With `true` alone, each address somebody
// makes up would be drawn and written to the disk. So the list is held here, before the routes.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { readPages, siteRoot } from './pages.mjs'
import { sectionAt } from './sections.mjs'

/** Nothing ever answers here. */
export const NO_PAGE = '/no-such-page'

/** An address as Next compares it: percent-encoded, with every sign that means something in a pattern taken as itself. */
const exact = (path) => encodeURI(path).replace(/[^\w/-]/g, '\\$&')
const folders = (at) => (existsSync(at) ? readdirSync(at, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : [])

/** The rewrites of the site, in their order: Next looks at them after the files of `public/` and the routes with a fixed address. */
export function siteRewrites(root = siteRoot()) {
  const pages = readPages(root).map((p) => (p.path === '/' ? '' : p.path))
  // A picture is read from the disk at every request and never written there (`app/pictures`), so its address is open: a new one needs no build.
  const known = [
    ...pages.flatMap((p) => [p, `/copy${p}`, `/snippet${p}`]).filter(Boolean),
    ...folders(join(root, 'own', 'prototypes')).map((id) => `/prototypes/${id}`),
  ]
  return [
    // Every page has a copy for machines and a picture for links, both at its own address.
    ...pages.flatMap((p) => [
      { source: `${exact(p)}/index\\.md`, destination: `/copy${p}` },
      { source: `${exact(p)}/snippet\\.png`, destination: `/snippet${p}` },
    ]),
    // The doors of `/api` answer for themselves.
    { source: `/:unknown((?!api/|pictures/|(?:${known.map((p) => exact(p.slice(1))).join('|')})$).+)`, destination: NO_PAGE },
  ]
}

/**
 * Where the pages that moved stand now: `guide/moved.json`, the old address and the new one. A page that answers at the old address, such as an
 * element's own, goes before its redirect. An address of a section is led away only for a time: an element writes its own page there later, and a browser keeps a redirect «for good» for good.
 */
export function siteRedirects(root = siteRoot()) {
  const file = join(root, 'guide', 'moved.json')
  if (!existsSync(file)) return []
  const pages = readPages(root).map((p) => p.path)
  return Object.entries(JSON.parse(readFileSync(file, 'utf8'))).filter(([from, to]) => !pages.includes(from) && pages.includes(to)).flatMap(([from, to]) => {
    const permanent = sectionAt(from) === null
    return [{ source: exact(from), destination: to, permanent }, ...['index.md', 'snippet.png'].map((tail) => ({ source: `${exact(from)}/${tail.replace('.', '\\.')}`, destination: `${to}/${tail}`, permanent }))]
  })
}
