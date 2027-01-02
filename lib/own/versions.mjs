// WHAT CHANGED FROM VERSION TO VERSION, said in three lists: Added, Changed, Removed. The page of a version is own/versions/<x.y.z>.md, and under each
// list a line names one thing and says in words what became of it:
//   - tool texts/count-words: counts the words of a text
//   - what the agent was told about the evening work          a line with no name, for what lies outside the names below
// What the element had at a version stands in own/versions/own.json, each thing with a mark of its content. By it `npm run own:version` writes the names
// itself, and `npm run own` refuses a build when something changed and no version says so. An element without this file is not judged: its next version makes it.
// The history of the starter is one file, STARTER-VERSIONS.md, and is read here too.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { readCommands } from './skills.mjs'

/** The lists of a version, by the heading of each. */
export const LISTS = /** @type {const} */ ({ added: 'Added', changed: 'Changed', removed: 'Removed' })
const KEYS = /** @type {(keyof typeof LISTS)[]} */ (Object.keys(LISTS))
const KIND = 'tool|service|skill|command|page|address|refusal|clock'

/** @typedef {{ what: string, words: string }} Change */
/** @typedef {Record<keyof typeof LISTS, Change[]>} Lists */

/** The lines of a list; what goes on under a line belongs to it. @param {string} text @returns {Change[]} */
export const changesIn = (text) => text.split(/^- /m).slice(1).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).map((l) => {
  const m = new RegExp(`^((?:${KIND}) \\S+?):(?:\\s+(.*))?$`).exec(l)
  return m ? { what: m[1], words: (m[2] ?? '').trim() } : { what: '', words: l }
})
const lineOf = (c) => `- ${[c.what && `${c.what}:`, c.words].filter(Boolean).join(' ')}`

const mark = (...parts) => { const h = createHash('sha256'); for (const p of parts) h.update(p).update('\0'); return h.digest('hex').slice(0, 16) }
const textOf = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n')
/** Every file of a folder, `a/b.md`. */
const filesIn = (dir, at = '') => (existsSync(join(dir, at)) ? readdirSync(join(dir, at)).filter((n) => !n.startsWith('.')).sort().flatMap((n) => (statSync(join(dir, at, n)).isDirectory() ? filesIn(dir, `${at}${n}/`) : [`${at}${n}`])) : [])

/**
 * What the element has today: the name of each thing and the mark of its content. Not here: its instruction, its documents of work, its pictures.
 * @param {string} root @param {{ groups: any[], engines: any[], addresses: string[], refusals: Record<string, any>, clock: boolean }} own @returns {Record<string, string>}
 */
export function thingsOf(root, own) {
  const at = (...p) => join(root, 'own', ...p), out = /** @type {Record<string, string>} */ ({})
  const folder = (dir) => mark(...filesIn(dir).filter((f) => f !== 'README.md').flatMap((f) => [f, textOf(join(dir, f))]))
  for (const g of own.groups) for (const t of g.tools) out[`tool ${g.name}/${t.name}`] = t.hash
  for (const e of own.engines) out[`service ${e.name}`] = folder(at('engines', e.name))
  for (const n of [...new Set(filesIn(at('skills')).filter((f) => f.includes('/')).map((f) => f.split('/')[0]))]) out[`skill ${n}`] = folder(at('skills', n))
  for (const g of readCommands(root, 'own')) for (const [n, c] of Object.entries(g.commands)) out[`command ${n}`] = mark(JSON.stringify(c))
  for (const f of filesIn(at('guide')).filter((f) => f.endsWith('.md') && !/(^|\/)README\.md$|^pictures\//.test(f))) out[`page /${f.replace(/\.md$/, '').replace(/(^|\/)index$/, '')}`] = mark(textOf(at('guide', f)).replace(/^changed: .*$/m, ''))
  for (const n of own.addresses) out[`address /api/${n}`] = mark(textOf(at('addresses', `${n}.mjs`)))
  for (const [n, r] of Object.entries(own.refusals)) out[`refusal ${n}`] = mark(JSON.stringify(r))
  if (own.clock) out['clock minute'] = mark(textOf(at('clock.mjs')))
  return out
}

/** What became of the things between two versions. @param {Record<string, string>} before @param {Record<string, string>} now @returns {Record<keyof typeof LISTS, string[]>} */
export const between = (before, now) => ({
  added: Object.keys(now).filter((k) => !(k in before)),
  changed: Object.keys(now).filter((k) => k in before && before[k] !== now[k]),
  removed: Object.keys(before).filter((k) => !(k in now)),
})

/**
 * The page of a version with its three lists written out of the difference: a name that is there keeps its words, a new one waits for them, a name
 * that no longer fits goes. Lines with no name stay. @param {string} text @param {Record<keyof typeof LISTS, string[]>} diff
 */
export function withLists(text, diff) {
  const [head, ...parts] = text.split(/^(?=## )/m), is = (p, name) => p.split('\n')[0].trim() === `## ${name}`
  const held = (k) => changesIn(parts.filter((p) => is(p, LISTS[k])).join('\n')), words = new Map(KEYS.flatMap((k) => held(k)).filter((c) => c.what && c.words).map((c) => [c.what, c.words]))
  const lists = KEYS.map((k) => [LISTS[k], [...diff[k].map((what) => ({ what, words: words.get(what) ?? '' })), ...held(k).filter((c) => !c.what)]]).filter(([, l]) => l.length)
  const rest = parts.filter((p) => !KEYS.some((k) => is(p, LISTS[k]))), at = rest.findIndex((p) => is(p, 'What')) + 1
  return [head, ...rest.slice(0, at), ...lists.map(([name, l]) => `## ${name}\n\n${/** @type {Change[]} */ (l).map(lineOf).join('\n')}\n\n`), ...rest.slice(at)].join('')
}

/** The number after this one: a thing that came or went is a middle step, a change is a small one. */
export function nextAfter(number, diff) {
  const [a, b, c] = number.split('.').map(Number)
  return diff.added.length || diff.removed.length ? `${a}.${b + 1}.0` : `${a}.${b}.${c + 1}`
}

/**
 * What the newest version does not say. `told`: its page is committed, so the next change belongs to the next version; until then it is a draft.
 * @param {{ last: (Lists & { version: string }) | undefined, before: Record<string, string>, held: Record<string, string> | undefined, now: Record<string, string>, told: boolean }} o
 * @returns {string[]}
 */
export function unsaid({ last, before, held, now, told }) {
  if (!last) return []
  const page = `own/versions/${last.version}.md`, out = []
  const name = (d) => KEYS.flatMap((k) => d[k].map((w) => `${k} ${w}`)), some = (l) => `${l.slice(0, 6).join(', ')}${l.length > 6 ? ` and ${l.length - 6} more` : ''}`
  for (const k of KEYS) for (const c of last[k]) if (!c.words) out.push(`${page}: “${LISTS[k]}” names ${c.what} and does not say in words what became of it`)
  if (told) {
    const d = between(held ?? {}, now), l = name(d)
    if (l.length) out.push(`the element is no longer what version ${last.version} says: ${some(l)}. Write the next version: npm run own:version -- ${nextAfter(last.version, d)} "<what is new>"`)
    return out
  }
  const d = between(before, now), lost = KEYS.flatMap((k) => d[k].filter((w) => !last[k].some((c) => c.what === w)).map((w) => `${k} ${w}`))
  if (lost.length) out.push(`${page} does not say: ${some(lost)}. The same command once more writes the names: npm run own:version -- ${last.version} "<title>"`)
  else if (!KEYS.some((k) => last[k].length)) out.push(`${page} has no “## Added”, “## Changed” or “## Removed”: say what is different, a line for each thing`)
  return out
}

/** The history of the starter: `## 0.2.5 | 2027-01-02 | The title`, then the lists. @param {string} text */
export const starterVersions = (text) => text.replace(/\r\n/g, '\n').split(/^## /m).slice(1).map((part) => {
  const [version, date = '', title = ''] = part.split('\n')[0].split('|').map((s) => s.trim()), list = (name) => changesIn(part.split(/^### /m).find((p) => p.startsWith(`${name}\n`)) ?? '')
  return { version, date, title, added: list('Added'), changed: list('Changed'), removed: list('Removed') }
})
