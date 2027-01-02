// FACTS OF THE CODE ON THE PAGES OF THE SITE. A page puts a mark on a line of its own and the reader of pages puts here what the code says about itself.
// A name, a number or a list is never typed twice, so a page cannot fall behind the code.
//   {{tools}}        the groups and the tools of own/tools, with their versions and engines
//   {{engines}}      the services of own/engines: what each does, its model, its price, who pays
//   {{refusals}}     the dictionary of lib/requests/refusals.mjs, by who has to act
//   {{events}}       what an app can be told first
//   {{versions}}     own/versions, the newest first: what was added, changed and removed
//   {{starter-versions}}   the same of the starter, STARTER-VERSIONS.md
//   {{commands}}     the commands of every native element; {{own-commands}} those of this one; {{skills}} and {{own-skills}} in the same way
//   {{files}}        every folder and every file of the element, as a tree that opens (lib/site/files.mjs)
//   {{routes}}       every address the element answers at, by who uses it (lib/site/routes.mjs)
//   {{pages}}        the pages of this site with their addresses
//   {{areas}}        the numbered list under this tree: what each area does and what it is for
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { openWords, readOwn } from '../own/read.mjs'
import { firstWords, readCommands, readSkills } from '../own/skills.mjs'
import { starterVersions } from '../own/versions.mjs'
import { EVENTS } from '../requests/events.mjs'
import { REFUSALS } from '../requests/refusals.mjs'
import { areasList, filesTree } from './files.mjs'
import { chapters, isLegal, plain, readPages } from './pages.mjs'
import { byGroup, routesOf } from './routes.mjs'

const read = (file) => { try { return readFileSync(file, 'utf8').replace(/\r\n/g, '\n') } catch { return '' } }
const tree = (lines) => ['```tree', ...lines, '```'].join('\n')
/** A place of this element that is still empty: what will stand here and how it comes. It goes by itself when there is something to show. */
const hint = (title, words) => `\`\`\`hint\n${title} | ${words}\n\`\`\``
/** A list of what an element has; an element that has nothing yet says so in words. */
const listed = (lines, none) => (lines.length ? tree(lines) : none)
const line = (depth, name, words) => `${'  '.repeat(depth)}${name}${words ? ` | ${words}` : ''}`
/** A phrase of the code as a sentence of a page: a capital, a full stop, the quotation marks of English; the code has short words of its own, the guide says the words of the list in the skill `voice-of-the-guide`. */
const PLAIN = [
  [/\ban asker\b/g, 'an app'], [/\basker\b/g, 'app'], [/\bthe sheet of the tool\b/g, 'the description of the tool'], [/\bsheets\b/g, 'descriptions'], [/\bsheet\b/g, 'description'],
  [/\ban engine\b/g, 'a service'], [/(?<!search )\bengines\b/g, 'services'], [/(?<!search )\bengine\b/g, 'service'], [/\bthe journal\b/g, 'the records'], [/\bthe architect\b/g, 'the owner'],
]
const sentence = (text) => {
  let t = text.trim().replace(/«/g, '“').replace(/»/g, '”').replace(/\|/g, '/')
  for (const [from, to] of PLAIN) t = t.replace(from, to)
  return t ? `${t[0].toUpperCase()}${t.slice(1)}${/[.!?]$/.test(t) ? '' : '.'}` : ''
}
const dollars = (micros) => `$${Number((micros / 1e6).toPrecision(3))}`
const day = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) // @node — a date written in a file, no person's hour

const PAYS = { caller: 'The app that asks pays with its own key', owner: 'The owner of the element pays', nobody: 'It costs nothing' }
const CARE = [
  ['asker', 'The app that asks'],
  ['architect', 'You, the owner of the node'],
  ['service', 'The outside service'],
  ['native', 'This element'],
  ['nobody', 'Agents of other nodes'],
]

const tools = (own) => listed(own.groups.flatMap((g) => [
  line(0, g.name, sentence(g.what)),
  ...g.tools.map((t) => line(1, `${t.name} ${t.sheet.version}`, `${sentence(t.sheet.what)}${t.sheet.engines.length ? ` Service: ${t.sheet.engines.join(', ')}.` : ''}`)),
]), 'This element has no tool yet.')

const engines = (own) => listed(own.engines.map(({ name, sheet: s }) => line(0, name, [
  sentence(s.what), s.model ? `Model: ${s.model}.` : 'No model.',
  `${PAYS[s.payer]}${s.payer === 'nobody' ? '' : `, ${dollars(s.price.micros)} per ${s.price.per}`}.`,
].join(' '))), 'No service is connected to this element yet.')

const refusals = () => CARE.map(([whose, title]) => {
  const mine = Object.entries(REFUSALS).filter(([, r]) => r.whose === whose)
  return mine.length ? `### ${title}\n\n${tree(mine.map(([code, r]) => line(0, `${code} ${r.status}`, `${sentence(r.means)}${r.todo === 'Nothing.' ? '' : ` ${sentence(r.todo)}`}`)))}` : ''
}).filter(Boolean).join('\n\n')

const events = (own) => tree([
  ...Object.entries(EVENTS).map(([name, words]) => line(0, name, sentence(words))),
  ...own.groups.flatMap((g) => g.tools.flatMap((t) => (t.sheet.events ?? []).map((e) => line(0, `${g.name}/${e.name}`, sentence(e.what))))),
])

const SIGNS = { added: '+', changed: '~', removed: '-' }
const history = (list) => ['```versions', ...list.flatMap((v) => [`${v.version} | ${day(v.date)} | ${sentence(v.title)}`, ...Object.entries(SIGNS).flatMap(([k, sign]) => v[k].map((c) => `${sign} ${c.what} | ${sentence(c.words)}`))]), '```'].join('\n')
const versions = (own) => [history(own.versions), ...(own.versions.length > 1 ? [] : [hint('The next version', 'After the first change the agent writes here what was added, what was changed and what was removed. Without these lines the element is not built.')])].join('\n\n')

/** The marks of the pages and what stands in their places; each is read only when a page asks for it. @param {string} root */
const SHELVES = { 'build-skills': 'For building', 'own-service-props-skills': 'For the daily work', outside: 'Of other people' }
const OWN_SKILL = hint('The first skill of this element', 'It comes together with the first tool. Write to the agent: “Add a tool that …”')
/** Skills as lines of a tree: the name and the first sentence of what each is for. */
const skillRows = (list) => listed(list.map((s) => line(0, s.name, sentence(plain(firstWords(s.about)).replace(/\s+[—–]\s+/g, ', ').replace(/^It /, '')))), OWN_SKILL)
/** The skills every native element has, shelf by shelf. */
const commonSkills = (root) => { const { common, outside } = readSkills(root), all = [...common, ...outside]; return [...new Set(all.map((s) => s.group))].map((g) => `### ${SHELVES[g] ?? sentence(g)}\n\n${skillRows(all.filter((s) => s.group === g))}`).join('\n\n') }
/** Every command, by the kind of work: what it does, what it takes and what it gives. */
const commandRows = (root, whose) => readCommands(root, whose).map((g) => `### ${g.name}\n\n${sentence(g.what)}\n\n${tree(Object.entries(g.commands).map(([name, c]) => line(0, name, `${sentence(c.what)}${c.takes ? ` Takes: ${c.takes}. Gives: ${c.gives}.` : ''}`)))}`).join('\n\n')
/** Every address by who uses it: the methods and the address, then what it does. */
const routeRows = (root) => byGroup(routesOf(root)).map((g) => `### ${g.name}\n\n${tree(g.routes.map((r) => line(0, `${r.methods.join(', ')} ${r.at}`, sentence(r.words))))}`).join('\n\n')
/** The pages in the order of the menu: the address and the question each answers. */
const pageRows = (root) => { const all = readPages(root).filter((p) => !isLegal(p)), row = (p, depth) => line(depth, p.path, sentence(p.heading)); return tree([...all.filter((p) => p.path === '/').map((p) => row(p, 0)), ...chapters(all).flatMap((c) => [row(c.page, 0), ...c.pages.map((p) => row(p, 1))])]) }
/** A text of the agent on a page: without its title and the line that takes in another file, every heading one level lower. */
const HIDDEN = 'A private part for the agent stands here. This page does not show it.'
const told = (root, file) => openWords(read(join(root, file)), HIDDEN).replace(/\r\n/g, '\n').replace(/^# .*\n+/, '').replace(/^@\S+\s*$/m, '').replace(/^(#{2,4}) /gm, '#$1 ').trim()

export function factsOf(root) {
  let known = null
  const own = () => (known ??= readOwn(root))
  return {
    '{{tools}}': () => tools(own()),
    '{{engines}}': () => engines(own()),
    '{{refusals}}': () => refusals(),
    '{{events}}': () => events(own()),
    '{{versions}}': () => versions(own()),
    '{{files}}': () => filesTree(root),
    '{{areas}}': () => areasList(root),
    '{{routes}}': () => routeRows(root),
    '{{pages}}': () => pageRows(root),
    '{{skills}}': () => commonSkills(root),
    '{{own-skills}}': () => skillRows(readSkills(root).own),
    '{{starter-versions}}': () => history(starterVersions(read(join(root, 'STARTER-VERSIONS.md')))),
    '{{commands}}': () => commandRows(root, 'common'),
    '{{own-commands}}': () => commandRows(root, 'own') || hint('The first command of this element', 'A command that only this element needs is kept in the folder own, beside its tools. Write to the agent: “Make a command that …”'),
    '{{instruction}}': () => told(root, 'CLAUDE.md'),
    '{{own-instruction}}': () => told(root, 'own/INSTRUCTION.md'),
  }
}
