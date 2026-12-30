// The key this native element opens the node's stores with: one place for the server code (`data-service.ts`) and `scripts/seed-media*.mjs`.
// 🔒 An element preinstalled with the node holds the node's data key (DATA_SECRET) and serves every element, so that key comes first.
// An element born on a node gets no DATA_SECRET, only its own ELEMENT_KEY (`<element id>.<mac>`), which opens only its own space in every store.
// ✗ With no key the data layer answers 401, and lib/db silently falls back to a local data/app.db.
// 🔒 No `node:fs` here, so any server file can import it. A script reads its own `.env.local` and passes the values in.

/**
 * The headers that open the stores: `{ 'X-Data-Secret' }`, `{ 'X-Element-Key' }` or none. `env` — the process environment by default.
 * @param {Record<string, string | undefined>} [env]
 * @returns {Record<string, string>}
 */
export function storeHeaders(env = process.env) {
  const node = String(env.DATA_API_KEY || env.DATA_SECRET || '').trim()
  if (node) return { 'X-Data-Secret': node }
  const own = String(env.ELEMENT_KEY ?? '').trim()
  return own ? { 'X-Element-Key': own } : {}
}

/**
 * Which key the headers carry — for words to a person: `element <id>`, `node` or `none`.
 * @param {Record<string, string>} headers
 * @returns {string}
 */
export function storeScope(headers) {
  if (headers['X-Element-Key']) return `element ${String(headers['X-Element-Key']).split('.')[0]}`
  return headers['X-Data-Secret'] ? 'node' : 'none'
}
