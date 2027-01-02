// THE ADDRESSES ON THE PAGE «ROUTES»: every address this element answers at, read from `app/` and `own/addresses/` and never typed.
// The words of an address are its line `// @api …`; the same line finds it in the code (`npm run check:api`). An address without words stops the check of the site.
// The built server has no such folder around it, so the list is taken once, at the build (`next.config.ts`, SITE_ROUTES).
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const read = (file) => { try { return readFileSync(file, 'utf8') } catch { return '' } }
/** The methods a door answers: `export function GET`, `export const GET`, `export { GET } from`. */
export const methodsOf = (door) => [...new Set([
  ...door.matchAll(/^export (?:(?:async )?function|const) (GET|POST|PUT|PATCH|DELETE)\b/gm),
  ...door.matchAll(/^export \{[^}]*\b(GET|POST|PUT|PATCH|DELETE)\b[^}]*\}/gm),
].map((m) => m[1]))]

/** The groups in the order a reader needs them: the first one that takes an address has it. */
const GROUPS = [
  { name: 'For your apps', takes: (at) => /^\/api\/(callers|contract)\b/.test(at) },
  { name: 'For search engines, messengers and AI agents', takes: (at) => !at.startsWith('/api/') },
  { name: 'For agents of other nodes: every request is refused', takes: (at) => at.startsWith('/api/network') },
  { name: 'For the node and its agent', takes: () => true },
]
/** An address whose folder is not what a visitor types: the file of Next, the rewrite of `addresses.mjs`. */
const SEEN = { 'sitemap.ts': '/sitemap.xml', 'robots.ts': '/robots.txt', 'manifest.ts': '/manifest.webmanifest', 'copy/[[...slug]]/route.ts': '/<page>/index.md', 'snippet/[[...slug]]/route.ts': '/<page>/snippet.png' }
/** `who` is the word of the code; a reader of the guide knows an app. */
const shown = (file) => SEEN[file] ?? `/${file.replace(/\/route\.tsx?$/, '').replace(/\[+(?:\.\.\.)?(\w+)\]+/g, (_, n) => `<${n === 'who' ? 'app' : n}>`)}`

/** @typedef {{ at: string, file: string, methods: string[], words: string, group: string }} Route */
/** Every address of a folder of an element. @param {string} root @returns {Route[]} */
export function routesOn(root) {
  const app = join(root, 'app'), files = existsSync(app) ? readdirSync(app, { recursive: true }).map((f) => String(f).split('\\').join('/')).filter((f) => /(^|\/)route\.tsx?$/.test(f) || f in SEEN).sort() : []
  const words = (text) => /^\s*\/\/\s*@api\s+(.+)$/m.exec(text)?.[1].trim() ?? ''
  const common = files.filter((f) => !f.startsWith('api/[name]/')).map((f) => { const text = read(join(app, f)), at = shown(f); return { at, file: `app/${f}`, methods: methodsOf(text).length ? methodsOf(text) : ['GET'], words: words(text), group: GROUPS.find((g) => g.takes(at))?.name ?? '' } })
  const folder = join(root, 'own', 'addresses'), old = existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith('.mjs') && !f.endsWith('.test.mjs')).sort() : []
  // An address of the element's own may have words of its own; without them it says what every one of them is.
  return [...common, ...old.map((f) => { const text = read(join(folder, f)); return { at: `/api/${f.slice(0, -4)}`, file: `own/addresses/${f}`, methods: methodsOf(text), words: words(text) || 'answer at an address that apps knew before the tools', group: 'Only in this element' } })]
}
/** The list of the build; whoever reads the folder itself, a check, asks the disk. @param {string} root @returns {Route[]} */
export const routesOf = (root) => (process.env.SITE_ROUTES ? JSON.parse(process.env.SITE_ROUTES) : routesOn(root))

/** The groups that have an address here, each with its addresses. @param {Route[]} routes */
export const byGroup = (routes) => [...new Set(['Only in this element', ...GROUPS.map((g) => g.name)])].map((name) => ({ name, routes: routes.filter((r) => r.group === name) })).filter((g) => g.routes.length)
