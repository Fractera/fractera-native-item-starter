// FACTS OF THE CODE ON THE PAGES OF THE SITE. A page puts a mark on a line of its own and the reader of pages puts here what the code says about itself.
// A name, a number or a list is never typed twice, so a page cannot fall behind the code.
//   {{tools}}        the groups and the tools of own/tools, with their versions and engines
//   {{engines}}      the services of own/engines: what each does, its model, its price, who pays
//   {{refusals}}     the dictionary of lib/requests/refusals.mjs, by who has to act
//   {{events}}       what an app can be told first
//   {{versions}}     own/versions, the newest first
//   {{own}}          the folder own/ as it stands now
//   {{folders}}      the folders of the element
//   {{roads}}        the roads of whoever asks: callers, contract, network
//   {{node-roads}}   the other doors: for the node and for the browser
// The words of a folder are the title of its README.md after the colon, the words of a door are its line `// @api`.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { readOwn } from '../own/read.mjs'
import { firstWords, readCommands, readSkills } from '../own/skills.mjs'
import { EVENTS } from '../requests/events.mjs'
import { REFUSALS } from '../requests/refusals.mjs'
import { plain } from './pages.mjs'

const read = (file) => { try { return readFileSync(file, 'utf8') } catch { return '' } }
const foldersOf = (dir) => { try { return readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() } catch { return [] } }
const tree = (lines) => ['```tree', ...lines, '```'].join('\n')
/** A list of what an element has; an element that has nothing yet says so in words. */
const listed = (lines, none) => (lines.length ? tree(lines) : none)
const line = (depth, name, words) => `${'  '.repeat(depth)}${name}${words ? ` | ${words}` : ''}`
/** A phrase of the code as a sentence of a page: a capital, a full stop, the quotation marks of English; the code says «asker», the guide says «app». */
const sentence = (text) => {
  const t = text.trim().replace(/«/g, '“').replace(/»/g, '”').replace(/\|/g, '/').replace(/\ban asker\b/g, 'an app').replace(/\basker\b/g, 'app')
  return t ? `${t[0].toUpperCase()}${t.slice(1)}${/[.!?]$/.test(t) ? '' : '.'}` : ''
}
/** What the title of a folder's README says after its name: `# own: what makes this element itself`. */
export const titleWords = (dir) => /^#\s+[^\n]*?(?:: | — )(.+)$/m.exec(read(join(dir, 'README.md')).split('\n').find((l) => l.startsWith('# ')) ?? '')?.[1] ?? ''
const dollars = (micros) => `$${Number((micros / 1e6).toPrecision(3))}`
const day = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) // @node — a date written in a file, no person's hour

const PAYS = { caller: 'The app that asks pays with its own key', owner: 'The owner of the element pays', nobody: 'It costs nothing' }
const CARE = [
  ['asker', 'The app that asks'],
  ['architect', 'You, the architect of the node'],
  ['service', 'The outside service'],
  ['native', 'This element'],
  ['nobody', 'The branch for agents of other nodes'],
]

const tools = (own) => listed(own.groups.flatMap((g) => [
  line(0, g.name, sentence(g.what)),
  ...g.tools.map((t) => line(1, `${t.name} ${t.sheet.version}`, `${sentence(t.sheet.what)}${t.sheet.engines.length ? ` Engine: ${t.sheet.engines.join(', ')}.` : ''}`)),
]), 'This element has no tool yet.')

const engines = (own) => listed(own.engines.map(({ name, sheet: s }) => line(0, name, [
  sentence(s.what), s.model ? `Model: ${s.model}.` : 'No model.',
  `${PAYS[s.payer]}${s.payer === 'nobody' ? '' : `, ${dollars(s.price.micros)} per ${s.price.per}`}.`,
].join(' '))), 'This element has no engine yet.')

const refusals = () => CARE.map(([whose, title]) => {
  const mine = Object.entries(REFUSALS).filter(([, r]) => r.whose === whose)
  return mine.length ? `### ${title}\n\n${tree(mine.map(([code, r]) => line(0, `${code} ${r.status}`, `${sentence(r.means)}${r.todo === 'Nothing.' ? '' : ` ${sentence(r.todo)}`}`)))}` : ''
}).filter(Boolean).join('\n\n')

const events = (own) => tree([
  ...Object.entries(EVENTS).map(([name, words]) => line(0, name, sentence(words))),
  ...own.groups.flatMap((g) => g.tools.flatMap((t) => (t.sheet.events ?? []).map((e) => line(0, `${g.name}/${e.name}`, sentence(e.what))))),
])

const versions = (own) => tree(own.versions.map((v) => line(0, v.version, `${day(v.date)}. ${sentence(v.title)}`)))

function ownTree(root, own) {
  const said = { ...Object.fromEntries(own.groups.flatMap((g) => [[`tools/${g.name}`, g.what], ...g.tools.map((t) => [t.dir, t.sheet.what])])), ...Object.fromEntries(own.engines.map((e) => [e.dir, e.sheet.what])) }
  const out = []
  const walk = (dir, depth) => {
    for (const name of foldersOf(join(root, 'own', dir))) {
      const at = dir ? `${dir}/${name}` : name, words = said[at] ?? titleWords(join(root, 'own', at))
      out.push(line(depth, name, sentence(words)))
      if (depth < 3 && !['guide', 'development', 'skills', 'prototypes'].includes(at)) walk(at, depth + 1)
    }
  }
  walk('', 1)
  return tree([line(0, 'own', sentence(titleWords(join(root, 'own')))), ...out])
}

const folders = (root) => tree(foldersOf(root).map((name) => [name, titleWords(join(root, name))]).filter(([, words]) => words).map(([name, words]) => line(0, name, sentence(words))))

/** The methods a door answers: `export function GET`, `export const GET`, `export { GET } from`. */
export const methodsOf = (door) => [...new Set([
  ...door.matchAll(/^export (?:(?:async )?function|const) (GET|POST|PUT|PATCH|DELETE)\b/gm),
  ...door.matchAll(/^export \{[^}]*\b(GET|POST|PUT|PATCH|DELETE)\b[^}]*\}/gm),
].map((m) => m[1]))]
const ASKERS = ['callers', 'contract', 'network']
function roads(root) {
  const api = join(root, 'app', 'api'), out = []
  const walk = (dir, name, depth) => {
    const door = read(join(dir, 'route.ts')), methods = methodsOf(door)
    const words = titleWords(dir) || /^\/\/ @api (.+)$/m.exec(door)?.[1] || ''
    out.push(line(depth, `${name}${methods.length ? ` ${methods.join(' ')}` : ''}`, sentence(words)))
    for (const child of foldersOf(dir)) walk(join(dir, child), child, depth + 1)
  }
  for (const name of ASKERS) walk(join(api, name), name, 0)
  return tree(out)
}

/** The other doors as a flat list: each stands alone, so its whole address is its name. */
function nodeRoads(root) {
  const api = join(root, 'app', 'api'), out = []
  const walk = (at) => {
    const door = read(join(api, at, 'route.ts'))
    if (door) out.push(line(0, `${at} ${methodsOf(door).join(' ')}`.trim(), sentence(/^\/\/ @api (.+)$/m.exec(door)?.[1] ?? '')))
    for (const child of foldersOf(join(api, at))) walk(`${at}/${child}`)
  }
  for (const name of foldersOf(api)) if (!ASKERS.includes(name)) walk(name)
  return tree(out)
}

/** The marks of the pages and what stands in their places; each is read only when a page asks for it. @param {string} root */
const SHELVES = { 'build-skills': 'For building', 'own-service-props-skills': 'For the daily work', outside: 'Of other people' }
/** Skills as lines of a tree: the name and the first sentence of what each is for. */
const skillRows = (list) => listed(list.map((s) => line(0, s.name, sentence(plain(firstWords(s.about)).replace(/\s+[—–]\s+/g, ', ').replace(/^It /, '')))), 'This element has no skill of its own yet.')
/** The skills every native element has, shelf by shelf. */
const commonSkills = (root) => { const { common, outside } = readSkills(root), all = [...common, ...outside]; return [...new Set(all.map((s) => s.group))].map((g) => `### ${SHELVES[g] ?? sentence(g)}\n\n${skillRows(all.filter((s) => s.group === g))}`).join('\n\n') }
/** Every command, by the kind of work: what it does, what it takes and what it gives. */
const commandRows = (root) => readCommands(root).map((g) => `### ${g.name}\n\n${sentence(g.what)}\n\n${tree(Object.entries(g.commands).map(([name, c]) => line(0, name, `${sentence(c.what)}${c.takes ? ` Takes: ${c.takes}. Gives: ${c.gives}.` : ''}`)))}`).join('\n\n')
/** A text of the agent on a page: without its title and the line that takes in another file, every heading one level lower. */
const told = (root, file) => read(join(root, file)).replace(/\r\n/g, '\n').replace(/^# .*\n+/, '').replace(/^@\S+\s*$/m, '').replace(/^(#{2,4}) /gm, '#$1 ').trim()

export function factsOf(root) {
  let read = null
  const own = () => (read ??= readOwn(root))
  return {
    '{{tools}}': () => tools(own()),
    '{{engines}}': () => engines(own()),
    '{{refusals}}': () => refusals(),
    '{{events}}': () => events(own()),
    '{{versions}}': () => versions(own()),
    '{{own}}': () => ownTree(root, own()),
    '{{folders}}': () => folders(root),
    '{{roads}}': () => roads(root),
    '{{node-roads}}': () => nodeRoads(root),
    '{{skills}}': () => commonSkills(root),
    '{{own-skills}}': () => skillRows(readSkills(root).own),
    '{{commands}}': () => commandRows(root),
    '{{instruction}}': () => told(root, 'CLAUDE.md'),
    '{{own-instruction}}': () => told(root, 'own/INSTRUCTION.md'),
  }
}
