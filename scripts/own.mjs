#!/usr/bin/env node
// WHAT THIS ELEMENT IS, WRITTEN OUT OF THE FOLDERS OF own/. Run by the prebuild and by hand after a change of a tool, engine or version:
//   npm run own                                 own/index.mjs (the static map of the server), own/refusals.mjs, own/addresses.json, the two registries, the tools, the addresses and the keys in the element's card
//   npm run own:version -- 1.1.0 "<title>"      a new page own/versions/1.1.0.md: the names of what was added, changed and removed, and today's versions of the tools;
//                                               the words after each name, what, why, the proof, the way back are written by you
//                                               the same command once more freezes a version anew while its page is not committed: nobody has got it yet
// 🔒 A changed tool cannot keep its old number: its folder is compared with what own/versions/registry.json froze for the last version.
// 🔒 A function does not change without its page: `lib/own/told.mjs`.
// 🔒 Nothing of the element changes in silence: what it has is compared with own/versions/own.json (`lib/own/versions.mjs`).
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { newer, readOwn } from '../lib/own/read.mjs'
import { OWN_GROUP } from '../lib/own/skills.mjs'
import { pagesBehind } from '../lib/own/told.mjs'
import { between, LISTS, thingsOf, unsaid, withLists } from '../lib/own/versions.mjs'
import { COMMON } from '../lib/requests/refusals-common.mjs'
import { readPages } from '../lib/site/pages.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const EXT = 'https://fractera.ai/a2a/ext/node/v1'
const read = (f) => { try { return readFileSync(join(ROOT, f), 'utf8').replace(/\r\n/g, '\n') } catch { return '' } }
const put = (f, text) => { if (read(f).replace(/\r\n/g, '\n') !== text) writeFileSync(join(ROOT, f), text) }
const pretty = (v) => `${JSON.stringify(v, null, 2)}\n`
const FROZEN = 'own/versions/registry.json'
const frozen = () => { try { return JSON.parse(read(FROZEN)) } catch { return {} } }
const HELD = 'own/versions/own.json'
/** What the element had at the last two versions; null in an element that has no such file yet. @returns {Record<string, Record<string, string>> | null} */
const held = () => (existsSync(join(ROOT, HELD)) ? JSON.parse(read(HELD)) : null)
/** The version before this one and this one: nobody asks about the older ones. `from` is the version this record began with: what the pages were before it, nobody knows. */
const hold = (number, now, was, before, from) => put(HELD, pretty({ ...(from ? { from } : {}), ...(was ? { [was]: before } : {}), [number]: now }))

/** The numbers of the tools against the last version told to the askers. @param {ReturnType<typeof readOwn>} own @returns {string[]} */
export function versionsWrong(own, held = frozen()) {
  const last = own.versions[0]?.version, was = held[last] ?? {}, out = []
  if (!last) return out
  for (const g of own.groups) for (const t of g.tools) {
    const full = `${g.name}/${t.name}`, had = was[full]
    if (!had) out.push(`own/tools/${full}: the askers were not told about it: npm run own:version -- <the next number> "<title>"`)
    else if (had.version === t.sheet.version && had.hash !== t.hash) out.push(`own/tools/${full} has changed and is still ${had.version}: raise “version” in its tool.json, or freeze a version that nobody has got yet once more: npm run own:version -- ${last} "<title>"`)
    else if (had.version !== t.sheet.version) out.push(`own/tools/${full} is ${t.sheet.version} and the askers know ${had.version}: npm run own:version -- <the next number> "<title>"`)
  }
  for (const full of Object.keys(was)) if (!own.groups.some((g) => g.tools.some((t) => `${g.name}/${t.name}` === full))) out.push(`own/tools/${full} is gone and the askers were not told: npm run own:version -- <the next number> "<title>"`)
  return out
}

/** The static map: a server bundle takes only what is imported by name. @param {ReturnType<typeof readOwn>} own */
export function mapOf(own) {
  const lines = ['// Written by `npm run own` out of the folders of own/. Do not edit: change the folder and run it again.']
  own.groups.forEach((g) => g.tools.forEach((t) => lines.push(`import * as ${idOf('tool', g.name, t.name)} from './${t.dir}/run.mjs'`)))
  own.engines.forEach((e) => lines.push(`import * as ${idOf('engine', e.name)} from './${e.dir}/call.mjs'`))
  if (own.clock) lines.push("import * as clock from './clock.mjs'")
  for (const name of own.addresses) lines.push(`import * as ${idOf('address', name)} from './addresses/${name}.mjs'`)
  lines.push('', '/** @type {Record<string, any>} */', 'export const GROUPS = {')
  for (const g of own.groups) {
    lines.push(`  ${JSON.stringify(g.name)}: { what: ${JSON.stringify(g.what)}, tools: {`)
    for (const t of g.tools) lines.push(`    ${JSON.stringify(t.name)}: { sheet: ${JSON.stringify(t.sheet)}, examples: ${JSON.stringify(t.examples)}, ...${idOf('tool', g.name, t.name)} },`)
    lines.push('  } },')
  }
  lines.push('}', '', '/** @type {Record<string, any>} */', 'export const ENGINES = {')
  for (const e of own.engines) lines.push(`  ${JSON.stringify(e.name)}: { sheet: ${JSON.stringify(e.sheet)}, ...${idOf('engine', e.name)} },`)
  lines.push('}', '', '/** @type {{ tick: (o: { at: Date }) => any } | null} */', `export const CLOCK = ${own.clock ? 'clock' : 'null'}`)
  lines.push('', '/** @type {Record<string, any>} */', 'export const ADDRESSES = {')
  for (const name of own.addresses) lines.push(`  ${JSON.stringify(name)}: ${idOf('address', name)},`)
  lines.push('}', '', '/** @type {any[]} */', `export const VERSIONS = ${JSON.stringify(own.versions.map(({ version, date, title, tools, what, ...v }) => ({ version, date, title, tools, what, ...Object.fromEntries(Object.keys(LISTS).filter((k) => v[k].length).map((k) => [k, v[k].map((c) => [c.what, c.words].filter(Boolean).join(': '))])) })))}`, '')
  return lines.join('\n')
}
/** The element's own refusals for the code: a file of its own, for the list of refusals is read by the tools that own/index.mjs brings in. @param {ReturnType<typeof readOwn>} own */
export const refusalsText = (own) => `// Written by \`npm run own\` out of own/refusals.json. Do not edit.\n/** @type {Record<string, any>} */\nexport const OWN_REFUSALS = ${JSON.stringify(own.refusals, null, 2)}\n`
const idOf = (...parts) => parts.join('_').replace(/-/g, '$')

/** The tools, the addresses known before them and the keys of the engines in the element's card: the node finds an element by its card, and the window of a key reads who pays from it. @param {any} card @param {ReturnType<typeof readOwn>} own */
export function cardOf(card, own) {
  const p = card.capabilities.extensions.find((e) => e.uri === EXT).params, mine = (x) => /^(?:tool|address):/.test(String(x ?? ''))
  const errors = Object.fromEntries(Object.entries({ ...own.refusals, ...COMMON }).map(([code, r]) => [code, r.means]))
  const tools = own.groups.flatMap((g) => g.tools.map((t) => ({ g, t, id: `tool:${g.name}/${t.name}`, path: `/api/callers/:who/tools/${g.name}/${t.name}` })))
  card.skills = [...card.skills.filter((s) => !mine(s.id)), ...tools.map(({ g, t, id, path }) => ({
    id, name: `${g.name}: ${t.name}`, description: `${t.sheet.what} Not over A2A: an HTTP door — POST ${path.replace(':who', '<your id>')} with your key in X-Node-Key.`,
    tags: ['http-door', 'tool', g.name], examples: t.examples.map((x) => x.when),
  })), ...own.addresses.map((name) => ({
    id: `address:${name}`, name: `/api/${name}`, description: `An address known before the tools, kept for those who ask it already. Whoever comes now asks the tool itself. Not over A2A: an HTTP door — ${own.methods[name].join(', ')} /api/${name} with your key in X-Node-Key.`,
    tags: ['http-door', 'address'], examples: [`${own.methods[name][0]} /api/${name}`],
  }))]
  p.doors = [...p.doors.filter((d) => !mine(d.skill)), ...tools.map(({ t, id, path }) => ({ skill: id, protocol: 'http', method: 'POST', path, key: 'X-Node-Key', input: t.examples[0]?.ask ?? {}, output: { ok: true, answer: t.examples[0]?.answer }, errors, callers: ['*'] })), ...own.addresses.flatMap((name) => own.methods[name].map((method) => ({ skill: `address:${name}`, protocol: 'http', method, path: `/api/${name}`, key: 'X-Node-Key', ...(method === 'GET' ? {} : { input: {} }), output: {}, errors, callers: ['*'] })))]
  p.process = [...(p.process ?? []).filter((x) => x.kind !== 'integration'), ...own.engines.filter((e) => e.sheet.payer !== 'nobody').map(({ sheet: s }) => ({ kind: 'integration', service: s.service, env: s.env, what: s.what, payer: s.payer, ...(s.fallback ? { fallback: s.fallback } : {}), ...(s.keys ? { keys: s.keys } : {}) }))]
  return card
}

const registryOf = (own) => ({
  tools: own.groups.map((g) => ({ group: g.name, what: g.what, tools: g.tools.map((t) => ({ tool: t.name, version: t.sheet.version, changed: t.sheet.changed, what: t.sheet.what, engines: t.sheet.engines })) })),
  engines: own.engines.map(({ name, sheet: s }) => ({ engine: name, service: s.service, model: s.model ?? null, payer: s.payer, env: s.env ?? null, price: s.price ?? null, changed: s.changed })),
})

/** A version is told to the askers when its page is committed; until then it is a draft. */
const isTold = (number) => { try { execFileSync('git', ['cat-file', '-e', `HEAD:./own/versions/${number}.md`], { cwd: ROOT, stdio: 'ignore', windowsHide: true }); return true } catch { return false } }

function version(number, title) {
  const own = readOwn(ROOT), last = own.versions[0]?.version, draft = last === number && !isTold(number)
  if (!/^\d+\.\d+\.\d+$/.test(number ?? '') || !title) throw new Error('npm run own:version -- <1.1.0> "<what is new, in a few words>"')
  if (last && !draft && newer(number, last) <= 0) throw new Error(`the last version is ${last}: the next one is larger`)
  const tools = own.groups.flatMap((g) => g.tools.map((t) => [`${g.name}/${t.name}`, { version: t.sheet.version, hash: t.hash }])), before = frozen()[(draft ? own.versions[1] : own.versions[0])?.version] ?? {}
  const fresh = tools.filter(([full, t]) => before[full]?.version !== t.version).map(([full, t]) => `${full} ${t.version}`)
  const now = thingsOf(ROOT, own), all = held(), was = (draft ? own.versions[1] : own.versions[0])?.version
  // An element that had no such file begins with today: of what it had before, only the tools are known.
  const had = all ? (all[was ?? ''] ?? {}) : { ...Object.fromEntries(Object.entries(now).filter(([k]) => !k.startsWith('tool '))), ...Object.fromEntries(Object.entries(before).map(([k, t]) => [`tool ${k}`, t.hash])) }
  // @node — the day a version is written, as a UTC date: no person's time zone is involved
  const page = `---\nversion: ${number}\ndate: ${new Date().toISOString().slice(0, 10)}\ntitle: ${title}\ntools: ${fresh.join(', ')}\n---\n\n## What\n\n\n## Why\n\n\n## Proof\n\n\n## The way back\n\n`
  const file = `own/versions/${number}.md`
  const begun = existsSync(join(ROOT, file)) ? read(file).replace(/^title: .*$/m, `title: ${title}`).replace(/^tools: .*$/m, `tools: ${fresh.join(', ')}`) : page
  writeFileSync(join(ROOT, file), withLists(begun, between(had, now)))
  put(FROZEN, pretty({ ...frozen(), [number]: Object.fromEntries(tools) }))
  hold(number, now, was, had, all ? all.from : number)
  console.log(`${file}: after each name write in words what became of it, then what, why, the proof and the way back, then npm run own`)
}

/** The skills of own/ where Claude Code looks for them: a mirror outside git, written whole every time. */
function mirrorSkills() {
  const from = join(ROOT, 'own/skills'), to = join(ROOT, '.claude/skills', OWN_GROUP, 'skills')
  rmSync(to, { recursive: true, force: true })
  if (existsSync(from)) cpSync(from, to, { recursive: true, filter: (f) => f !== join(from, 'README.md') })
}

function index() {
  const own = readOwn(ROOT), numbers = versionsWrong(own), things = thingsOf(ROOT, own), all = held(), [last, was] = own.versions
  // The first version is where an element begins, committed or not.
  const told = !was || isTold(last.version), before = all?.[was?.version ?? ''] ?? {}
  const wrong = [...own.wrong, ...numbers, ...(all && !numbers.length ? unsaid({ last, before, held: all[last?.version], now: things, told }) : []), ...(all && !numbers.length && was && /** @type {any} */ (all).from !== last.version ? pagesBehind(last, between(before, told ? all[last.version] ?? {} : things), readPages(ROOT)) : [])]
  if (wrong.length) { for (const w of wrong) console.error(`  ✗ ${w}`); console.error(`===OWN_FAILED=== ${wrong.length}`); process.exit(1) }
  if (all && !told) hold(last.version, things, was.version, before, /** @type {any} */ (all).from)
  const r = registryOf(own), card = JSON.parse(read('OWN-SERVICE-PROPS/A2A-CARD.json'))
  put('own/index.mjs', mapOf(own))
  put('own/refusals.mjs', refusalsText(own))
  put('own/addresses.json', pretty(own.addresses))
  put('own/tools/registry.json', pretty(r.tools))
  put('own/engines/registry.json', pretty(r.engines))
  put('OWN-SERVICE-PROPS/A2A-CARD.json', pretty(cardOf(card, own)))
  mirrorSkills()
  console.log(`===OWN_OK=== ${own.groups.length} groups, ${own.groups.flatMap((g) => g.tools).length} tools, ${own.engines.length} engines, version ${own.versions[0].version}`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try { if (process.argv[2] === 'version') version(process.argv[3], process.argv[4]); else index() } catch (e) { console.error(`===OWN_FAILED=== ${/** @type {any} */ (e).message}`); process.exit(1) }
}
