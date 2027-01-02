// A FUNCTION AND ITS PAGE GROW TOGETHER. The architect, 2 January 2027: the development of an element goes in parallel with its documentation.
// A page says in its head which functions it explains: `tells: tool texts/count-words, service openai`. By this line:
//   a new function      a tool stands on a page of `/how-it-works`, a service with a key on a page of `/set-up`; without it there is no build, whether
//                       the site is open to a search or not (`scripts/check-site.mjs`), and `npm run tool:add` makes no tool before its page
//   a changed function  the version that changed it also changes the page that tells it, or says why the page stays true (`scripts/own.mjs`)
// Whether the words of the page are good and true no code can see: that is what the architect looks at.
import { starterIn } from '../site/pages.mjs'

const FUNCTION = /^(?:tool [a-z][a-z0-9-]*\/[a-z][a-z0-9-]*|service [a-z][a-z0-9-]*)$/
/** In the words of a version: the function is different and its page is still right. */
const STANDS = /\bThe page stands: \S+/

/** What a person or an app meets, and the section where it is told. A service without a key is a program of the element: nobody sets it up. @param {{ groups: any[], engines: any[] }} own */
export const functionsOf = (own) => [
  ...own.groups.flatMap((g) => g.tools.map((t) => ({ what: `tool ${g.name}/${t.name}`, at: '/how-it-works' }))),
  ...own.engines.filter((e) => e.sheet.payer !== 'nobody').map((e) => ({ what: `service ${e.name}`, at: '/set-up' })),
]

/** The pages that tell this function, outlines left out; `at` keeps to one section. @param {string} what @param {import('../site/pages.mjs').SitePage[]} pages @param {string} [at] */
export const pagesOf = (what, pages, at = '') => pages.filter((p) => p.own && !p.skeleton && p.tells.includes(what) && (!at || p.path === at || p.path.startsWith(`${at}/`)))

/** What works and is told nowhere. @param {{ groups: any[], engines: any[] }} own @param {import('../site/pages.mjs').SitePage[]} pages @returns {string[]} */
export const untold = (own, pages) => functionsOf(own).filter((f) => !pagesOf(f.what, pages, f.at).length).map((f) => `${f.what} is there and no page tells it. Write it on a page of ${f.at}, and name it in the head of that page: “tells: ${f.what}”`)

/** What a page names and the element does not have. A page comes before its function, so a page closed to a search may be ahead. @param {{ groups: any[], engines: any[] }} own @param {import('../site/pages.mjs').SitePage} page @returns {string[]} */
export function tellsWrong(own, page) {
  const there = new Set([...own.groups.flatMap((g) => g.tools.map((t) => `tool ${g.name}/${t.name}`)), ...own.engines.map((e) => `service ${e.name}`)])
  return page.tells.flatMap((w) => (!FUNCTION.test(w) ? [`«tells» is “tool <group>/<name>” or “service <name>”, by commas, and not “${w}”`]
    : !there.has(w) && !page.closed ? [`«tells» names ${w}, and the element does not have it: take it out, or close the page with “search: no” until it works`] : []))
}

/** Why a new tool is not made yet; null when its page is there. @param {string} root @param {string} full @param {import('../site/pages.mjs').SitePage[]} pages */
export const pageFirst = (root, full, pages) => (starterIn(root) || pagesOf(`tool ${full}`, pages, '/how-it-works').length ? null
  : `the page comes first. Tell this function in own/guide/how-it-works.md or on a page of own/guide/how-it-works/: where it is found, what is seen, how it goes. In the head of the page write “tells: tool ${full}”, and “search: no” until it works. Then run this command again (skill grow-with-the-architect)`)

/**
 * Functions that a version added or changed while the pages that tell them stayed as they were.
 * @param {{ version: string, added: { what: string, words: string }[], changed: { what: string, words: string }[] }} last
 * @param {Record<'added' | 'changed' | 'removed', string[]>} diff @param {import('../site/pages.mjs').SitePage[]} pages @returns {string[]}
 */
export function pagesBehind(last, diff, pages) {
  const moved = new Set([...diff.added, ...diff.changed])
  return [...moved].filter((w) => FUNCTION.test(w)).flatMap((w) => {
    const tell = pagesOf(w, pages), line = [...last.added, ...last.changed].find((c) => c.what === w)
    if (!tell.length || tell.some((p) => moved.has(`page ${p.path}`)) || STANDS.test(line?.words ?? '')) return []
    return [`${w} is different in version ${last.version}, and ${tell.map((p) => p.file).join(', ')} says what it said before. Change the page too, or end the line of ${w} in own/versions/${last.version}.md with “The page stands: <why it is still true>”`]
  })
}
