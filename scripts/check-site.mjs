// THE PAGES OF THE SITE ARE WHOLE AND TRUE: node scripts/check-site.mjs
//   the head    name, title (60 letters at most), heading, answer (160 at most), order, the day in «changed»
//   the day     a page with new words carries the day they were written: a search engine reads that day
//   the text    no mark is left unfilled, every drawing can be drawn, «In short» and three to five questions on every page but the legal ones
//   the links   an address of the site is a living page, a picture is there and is described in words
//   the chat    `ask.json` has every word of the chat through Google, six questions, and the name of the element in the line that goes to Google
//   the tree    every file of the element is in it and nothing else, every number has its line under the frame, every area has its words
//   the code    a file, a command, a door or a refusal named on a page exists in this element
//   the map     the six sections of `lib/site/sections.mjs` are written, an outline is not; `/how-it-works` shows every function
//   the growth  a function has its page from its first day: `tells` in the head, also while the site is closed to a search (`lib/own/told.mjs`)
//   the routes  every address of the element has its words, `// @api …`
//   the words   English alone, nothing is promised for later, no dash instead of a sentence; the element is «a starter», never «a template»
// A page of the guide is documentation: when the code moves on, this check says which page has fallen behind.
import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DOOR } from '../lib/requests/events.mjs'
import { REFUSALS } from '../lib/requests/refusals.mjs'
import { compareOf, exchangeOf, fanOf, filesOf as rowsOf, hintOf, roadOf } from '../lib/site/drawings.mjs'
import { readOwn } from '../lib/own/read.mjs'
import { functionsOf, tellsWrong, untold } from '../lib/own/told.mjs'
import { factsOf } from '../lib/site/facts.mjs'
import { areasOf, filesOn } from '../lib/site/files.mjs'
import { anchor, FOLDERS, headingsOf, isLegal, pageAt, partsOf, pictures, plain, questionsOf, readPages, starterIn } from '../lib/site/pages.mjs'
import { methodsOf, routesOn } from '../lib/site/routes.mjs'
import { addressOn } from '../lib/site/own-address.mjs'
import { screensIn } from '../lib/site/screens.mjs'
import { sectionAt, SECTIONS } from '../lib/site/sections.mjs'
import { filesOf } from './check-tree.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const FOLDER = /^(?:own|lib|app|scripts|guide|components|config|public|styles|\.claude|OWN-SERVICE-PROPS|APP-CONFIG|DESIGN-CONFIG)\/[^\s<…*]*$/
/** Not in the tree: the keeper of an empty folder and the plans of a person. */
const PLAN = /(^|\/)\.gitkeep$|^own\/development\/[^/]+\/(?!README\.md$)/
const LATER = /coming soon|not (?:built|working|ready|available) yet|work in progress|under construction|lorem ipsum/i

/** The door of an address: a folder in square brackets takes any word. @param {string} root @param {string} address @returns {string | null} */
export function doorOf(root, address) {
  let dir = join(root, 'app')
  for (const part of address.split(/[?#]/)[0].split('/').filter(Boolean)) {
    const next = existsSync(join(dir, part)) ? part : (() => { try { return readdirSync(dir).find((n) => /^\[[^.\]]+\]$/.test(n)) } catch { return undefined } })()
    if (!next) return null
    dir = join(dir, next)
  }
  return existsSync(join(dir, 'route.ts')) ? join(dir, 'route.ts') : null
}

/** The words a reader never meets on the common pages, and what stands instead: the list of the skill `voice-of-the-guide`. The pages of `own/guide` are not judged: a search engine or a door may be their subject. */
const OLD_WORDS = [
  [/\b(?:callers?|askers?)\b/i, 'app'], [/\bsheets?\b/i, 'description'], [/\b(?:(?<!search )engines?|providers?)\b/i, 'service'], [/\b(?:roads?|doors?|endpoints?)\b/i, 'address'],
  [/\bjournals?\b/i, 'records'], [/\barchitects?\b/i, 'you, the owner of the node'], [/\b(?:bills?|spend)\b/i, 'cost'],
]
/** What is left of a page for its reader: no code, no address, no mark, no line of the head that is not shown. @param {string} text */
const readWords = (text) => text.replace(/^(?:next|road|title|cover): .*$/gm, '').replace(/^( *)```(?!road|tree|compare|fan|hint)\w*\n[\s\S]*?^\1```$/gm, '').replace(/^ *```.*$/gm, '').replace(/^((?:[^|\n]*\|){3})[^|\n]*$/gm, '$1').replace(/`[^`\n]*`/g, '').replace(/\bown\/[\w/.-]+|\b[\w-]+\.(?:json|mjs|ts|md)\b/g, '').replace(/\]\([^)]*\)/g, ']').replace(/\{\{[^}]*\}\}/g, '')
/** @param {string} text the file of a page @returns {string[]} */
export const oldWords = (text) => { const t = readWords(text); return OLD_WORDS.flatMap(([word, instead]) => { const m = word.exec(t); return m ? [`the word “${m[0]}” is not for a reader: ${instead}`] : [] }) }

const withoutDrawings = (text) => text.replace(/^```[\s\S]*?^```$/gm, '')
const drawings = (text) => [...text.matchAll(/^```(\w*)\n([\s\S]*?)\n```$/gm)].map((m) => ({ kind: m[1], text: m[2] }))

/** What is wrong with the pages of an element, a line for each. @param {string} root @returns {string[]} */
export function siteWrong(root) {
  const words = { ...factsOf(root), '{{analytics}}': '', '%NAME%': 'Native Element', '%SITE%': 'Native Element Guide' }
  const pages = readPages(root, words), shots = pictures(root), out = [], own = readOwn(root)
  const commands = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts ?? {}
  const titles = new Map(), name = JSON.parse(readFileSync(join(root, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), 'utf8')).name
  // the chat through Google
  const chat = Object.assign({}, ...FOLDERS.map((f) => { try { return JSON.parse(readFileSync(join(root, f.dir, 'ask.json'), 'utf8')) } catch (e) { return e.code === 'ENOENT' ? {} : { broken: `${f.dir}/ask.json cannot be read: ${e.message}` } } }))
  if (chat.broken) out.push(chat.broken)
  for (const k of ['title', 'sub', 'label', 'prefix', 'own', 'go', 'foot', 'corner', 'close']) if (typeof chat[k] !== 'string' || !chat[k]) out.push(`ask.json: «${k}» is missing`)
  for (const k of ['title', 'text', 'get', 'own']) if (!chat.back?.[k]) out.push(`ask.json: «back.${k}» is missing`)
  if (chat.items?.length !== 6 || new Set(chat.items).size !== 6) out.push('ask.json: the chat has six different questions')
  if (!String(chat.prefix).includes('%NAME%') && !String(chat.prefix).includes(name)) out.push('ask.json: «prefix» goes to Google before the question, and it does not name this element')
  const address = addressOn(root, JSON.parse(readFileSync(join(root, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), 'utf8')))
  if (!/%ADDRESS%/.test(String(chat.prefix)) && !String(chat.prefix).includes(address)) out.push(`ask.json: «prefix» does not say the address of this site. Write %ADDRESS% where it belongs, as in guide/ask.json: it becomes ${address}`)
  if (/[\u0400-\u04FF]/.test(JSON.stringify(chat))) out.push('ask.json: the guide speaks English alone')
  // the tree
  for (const a of areasOf(root)) if (!a.words) out.push(`the folder ${a.at} has no words for the tree of files: the title of its README.md is “# name: what it is for”`)
  const git = filesOf(root).files?.filter((f) => lstatSync(join(root, f), { throwIfNoEntry: false })?.isFile() && !PLAN.test(f)), here = git ? filesOn(root).filter((f) => !f.endsWith('/')) : []
  for (const f of git ?? []) if (!here.includes(f)) out.push(`the tree of files has lost ${f}: lib/site/files.mjs reads .gitignore otherwise than git`)
  for (const f of here) if (!git?.includes(f)) out.push(`the tree of files shows ${f}, and git ignores it`)
  for (const r of routesOn(root)) if (!r.words) out.push(`${r.file}: the address ${r.at} has no words for the page Routes: a line “// @api what it does”`)
  for (const p of pages) {
    const say = (ok, what) => { if (!ok) out.push(`${p.file}: ${what}`) }
    const legal = isLegal(p), prose = withoutDrawings(p.body)
    // the head
    for (const k of ['name', 'title', 'heading']) say(p[k] && p[k] !== p.path.slice(1), `«${k}» is missing in the head`)
    say(p.title.length <= 60, `the title has ${p.title.length} letters, a search shows 60`)
    say(legal || p.answer, '«answer» is missing: one or two phrases that already answer')
    say(p.answer.length <= 160, `the answer has ${p.answer.length} letters, a search shows 160`)
    say(/^\d{4}-\d{2}-\d{2}$/.test(p.changed ?? ''), '«changed» is the day of the last change, 2026-12-30')
    say(!titles.has(p.title), `the title is the same as in ${titles.get(p.title)}`)
    titles.set(p.title, p.file)
    for (const w of p.own ? tellsWrong(own, p) : []) say(false, w)
    // the text
    for (const m of p.body.matchAll(/\{\{[^}]*\}\}|%[A-Z]+%/g)) say(false, `nothing stands behind the mark ${m[0]}: lib/site/facts.mjs knows them all`)
    const asked = questionsOf(p.body)
    if (p.path === '/' && !p.skeleton) say(p.cover, '«cover» is missing in the head: file | what is seen on it. The home carries the cover of the site')
    if (p.cover) { say(shots.has(p.cover.file), `the picture ${p.cover.file} is not there`); say(p.cover.alt.length >= 40 && p.cover.alt.length <= 160, `the words of the cover have ${p.cover.alt.length} letters: 40 to 160`) }
    if (p.path === '/' && !p.skeleton) say(p.picture || partsOf(p.body).lead, 'the home begins with a drawing or a picture that explains the subject, before its first heading')
    if (!legal && !p.skeleton) {
      say(partsOf(p.body).short, 'the part «## In short» is missing')
      say(asked.length >= 3 && asked.length <= 5, `there are ${asked.length} questions, a page has three to five`)
      for (const q of asked) say(q.answer, `the question «${q.question}» has no answer`)
      for (const q of asked) say(!/^(```|\||#|- |\d+\. )/m.test(q.text), `the answer to «${q.question}» is more than sentences: a list, a table or a drawing belongs to the text above`)
    }
    const seen = new Set()
    for (const h of headingsOf(p.body)) { say(!seen.has(h.id), `two headings have one address: #${h.id}`); seen.add(h.id) }
    for (const d of drawings(p.body)) {
      if (d.kind === 'road') for (const s of roadOf(d.text)) say(s.title && s.words, `a step of a road without words: ${s.title}`)
      if (d.kind === 'hint') for (const h of hintOf(d.text)) say(h.title && h.words, `a hint without a title or without words: ${h.title || h.words}`)
      if (d.kind === 'files') {
        const numbers = (rows) => rows.flatMap((r) => [...(r.number ? [Number(r.number)] : []), ...numbers(r.inside)])
        const listed = (/^\d+\. .+(?:\n\d+\. .+)*/m.exec(p.body.slice(p.body.indexOf(d.text) + d.text.length))?.[0] ?? '').split('\n').map((l) => parseInt(l, 10))
        say(String(numbers(rowsOf(d.text)).sort((a, b) => a - b)) === String(listed), 'the numbers of a tree and the numbered list under it are not the same')
      }
      if (d.kind === 'fan') say(fanOf(d.text).columns.length >= 2, 'a fan has two or three columns: a, b -> hub -> x, y')
      if (d.kind === 'compare') { const { sides, note } = compareOf(d.text); say(sides.length === 2 && sides.every((s) => s.title && s.columns.length >= 2), 'a comparison has two sides, each with a title and a fan under it'); say(note.length > 40, 'a comparison ends with words for the reader') }
      if (d.kind === 'exchange') for (const x of exchangeOf(d.text)) {
        say(x.title && x.line, `an exchange without a title or a line: ${x.title || x.line}`)
        const [, method, address] = /^(GET|POST|PUT|PATCH|DELETE) (\/\S+)$/.exec(x.line) ?? []
        if (!method || address === DOOR) continue
        const door = doorOf(root, address)
        say(door && methodsOf(readFileSync(door, 'utf8')).includes(method), `there is no door ${method} ${address}`)
      }
    }
    // the links
    for (const [, picture, text, href] of prose.matchAll(/(!?)\[([^\]]*)\]\(([^)\s]+)\)/g)) {
      if (picture) { say(shots.has(href.replace('/pictures/', '')), `the picture ${href} is not there`); say(text.length > 12, `the picture ${href} is not described in words`) }
      else if (href.startsWith('#')) say(headingsOf(p.body).some((h) => h.id === href.slice(1)), `there is no heading ${href}`)
      else if (href.startsWith('/')) {
        const [path, hash] = href.split('#'), to = pageAt(path, pages)
        say(to, `the link ${href} leads to no page`)
        if (to && hash) say(headingsOf(to.body).some((h) => h.id === anchor(hash)), `there is no heading #${hash} on ${path}`)
      }
    }
    for (const s of screensIn(prose)) say(s.notes.every((n, i) => n.startsWith(`${i + 1}. **`) && /^\d+\. \*\*[^*]+\*\* \S/.test(n)), `the notes of the screen ${s.file} are 1. **The name.** One sentence. and go by the numbers on the picture`)
    if (p.picture) { say(shots.has(p.picture.file), `the picture ${p.picture.file} is not there`); say(p.picture.alt.length > 12, `the picture ${p.picture.file} is not described in words`) }
    // A common page may name a section that this element has not written yet: the line comes onto the page together with the section.
    for (const path of p.next) say(pageAt(path, pages) || (!p.own && sectionAt(path)), `«next» names ${path}, and there is no such page`)
    // the code
    for (const [, code] of prose.matchAll(/`([^`\n]+)`/g)) {
      const [, command] = /^npm run ([\w:.-]+)/.exec(code) ?? []
      if (command) say(commands[command], `there is no command ${code}`)
      else if (/^\/api\//.test(code)) say(doorOf(root, code), `there is no door ${code}`)
      else if (FOLDER.test(code)) say(existsSync(join(root, code)), `there is no ${code}`)
      else if (/^[a-z]+(?:_[a-z]+)+$/.test(code)) say(REFUSALS[code], `there is no refusal ${code}`)
    }
    // the words
    if (p.file.startsWith('guide/')) for (const w of oldWords(readFileSync(join(root, p.file), 'utf8').replace(/\r\n/g, '\n'))) say(false, `${w} (skill voice-of-the-guide)`)
    say(!/[\u0400-\u04FF]/.test(p.body + p.title + p.answer + p.heading), 'the guide speaks English alone')
    say(!/[—–]/.test(p.body + p.title + p.answer + p.heading), 'a dash stands where a full stop, a comma or a colon belongs')
    const later = LATER.exec(p.body)?.[0] ?? /\bTODO\b/.exec(p.body)?.[0]
    say(!later, `something is promised for later: ${later}`)
    say(p.own || !/\btemplate\b/i.test(prose), 'the word is «starter»')
  }
  return out
}

/** Is a function seen on this page: a screen with its numbered notes, or, when apps alone meet it, a real request with its answer. */
const shows = (page) => screensIn(withoutDrawings(page.body)).length > 0 || drawings(page.body).some((d) => d.kind === 'exchange')
/**
 * The map of the site against `sections.mjs`. An element that works, its own home open to a search and a tool in it, owes every section: what lacks is red.
 * While it is being built the cases and the rest only say what is still to be written. The starter owes them always.
 * `due` is red today. A function never waits for the opening: from the first one on, the home, its page and, for a service with a key, `/set-up` are due.
 * @param {string} root @returns {{ owed: boolean, due: string[], lacks: string[] }}
 */
export function mapOf(root) {
  const pages = readPages(root), home = pageAt('/', pages), starter = starterIn(root), lacks = [], early = [], own = readOwn(root), functions = functionsOf(own)
  const needed = new Set(functions.length ? ['/', ...functions.map((f) => f.at)] : [])
  const owed = starter || Boolean(home?.own && !home.closed && own.groups.some((g) => g.tools.length))
  for (const s of SECTIONS) {
    const from = lacks.length
    const page = pageAt(s.path, pages), inside = pages.filter((p) => p.path.startsWith(`${s.path}/`)), by = s.fills ? `, stage ${s.fills} of the skill grow-with-the-architect` : ''
    if (!page || page.skeleton) { lacks.push(`the section “${s.name}” (${s.path}) is not written: ${s.says}${by}${page?.own ? `. Is it written? Then take the line “skeleton: yes” out of ${page.file}` : ''}`); if (needed.has(s.path)) early.push(...lacks.slice(from)); continue }
    if (page.closed && !home?.closed) lacks.push(`the section “${s.name}” (${s.path}) is closed to a search, “search: no”, and the home is open`)
    if (plain(withoutDrawings(partsOf(page.body).main)).split(/\s+/).length < 40 && !inside.length) lacks.push(`the section “${s.name}” (${s.path}) is almost empty: ${s.says}${by}`)
    // The first page of the chapter may only lead to the functions, each on a page of its own.
    if (s.path === '/how-it-works') for (const p of inside.length ? inside : [page]) if (!shows(p)) lacks.push(`${p.file}: a function is told and not shown. It needs a screen with its numbered notes, or a real request with its answer when apps alone meet it`)
    if (needed.has(s.path)) early.push(...lacks.slice(from))
  }
  const quiet = starter ? [] : untold(own, pages)
  return { owed, due: [...(owed ? lacks : early), ...quiet], lacks: [...lacks, ...quiet] }
}

/**
 * Pages changed since the last commit under an old day. An element answers for its own pages alone: the common ones come with their day.
 * @param {{ file: string, own: boolean, changed: string | null }[]} pages @param {string[]} touched files that differ from the last commit @param {number} now @param {boolean} starter
 */
export function oldDays(pages, touched, now, starter = false) {
  // @node — the day of whoever writes is at most one away from the day of UTC
  const near = [-1, 0, 1].map((d) => new Date(now + d * 86_400_000).toISOString().slice(0, 10))
  return pages.filter((p) => (p.own || starter) && touched.includes(p.file) && !near.includes(p.changed ?? '')).map((p) => `${p.file}: the words are new and «changed» still says ${p.changed}`)
}
/** @param {string} root */
function touchedIn(root) {
  const git = (...a) => execFileSync('git', ['-C', root, '-c', 'core.quotepath=off', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean)
  try { return [...git('diff', '--relative', '--name-only', 'HEAD', '--', 'guide', 'own/guide'), ...git('ls-files', '--others', '--exclude-standard', '--', 'guide', 'own/guide')] } catch { return [] }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = process.argv[2] ?? ROOT, id = JSON.parse(readFileSync(join(root, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), 'utf8')).id
  const map = mapOf(root), wrong = [...siteWrong(root), ...map.due, ...oldDays(readPages(root), touchedIn(root), Date.now(), id === 'item')]
  if (wrong.length) { console.log(`The guide has fallen behind (${wrong.length}):\n${wrong.map((w) => `  ${w}`).join('\n')}`); process.exit(1) }
  if (map.lacks.length) console.log(`The element is still being built. Its site waits for (${map.lacks.length}):\n${map.lacks.map((w) => `  ${w}`).join('\n')}`)
  console.log(`check-site: ${readPages(root).length} pages are whole and true`)
}
