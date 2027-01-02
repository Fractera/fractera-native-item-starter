// THE FOLDER `own/` READ WHOLE: the one folder by which native elements differ. Everything that speaks of a tool or an engine
// takes it from here: the static map for the server, the registries, the card of the element, the guard, the pages of the site.
// Nothing about them is typed twice.
//   own/tools/<group>/group.json  own/tools/<group>/<tool>/{tool.json, run.mjs, examples.json, README.md}
//   own/engines/<engine>/{engine.json, call.mjs, README.md}      own/versions/<x.y.z>.md
// Made only when they are needed:
//   own/refusals.json   what only this element refuses      own/clock.mjs   its own work every minute
//   own/addresses/<name>.mjs   an address /api/<name> that somebody knew before the tools      own/checks.json   its own checks before a build
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { COMMON } from '../requests/refusals-common.mjs'
import { strangeWords, wrongOf } from '../requests/schema.mjs'
import { changesIn } from './versions.mjs'

/** The files a group, a tool and an engine are made of: `npm run tool:add` and `npm run engine:add` write them, this reader asks for them. */
export const MADE_OF = {
  group: ['group.json', 'README.md'],
  tool: ['tool.json', 'run.mjs', 'examples.json', 'README.md'],
  engine: ['engine.json', 'call.mjs', 'README.md'],
}

const NAME = /^[a-z][a-z0-9-]{0,38}$/
const VERSION = /^\d+\.\d+\.\d+$/
const DATE = /^\d{4}-\d{2}-\d{2}$/
const PAYERS = ['caller', 'owner', 'nobody']
/** What a tool may want beside its input: `tz`, the zone of the asker's person; `who`, the id of the asker itself, read from its key. */
const NEEDS = ['tz', 'who']

const CARES = ['asker', 'architect', 'service', 'native']
/** What a line of own/refusals.json is made of: the key and what it has to be. @type {[string, (v: any) => boolean, string][]} */
const REFUSAL = [
  ['status', (v) => Number.isInteger(v) && v >= 400 && v <= 599, 'a number of HTTP from 400 to 599'],
  ['whose', (v) => CARES.includes(v), `one of ${CARES.join(', ')}`],
  ['taken', (v) => typeof v === 'boolean', 'true when the work had begun and the number is spent, false when the number is still free'],
  ['means', (v) => typeof v === 'string' && v.trim() !== '', 'what happened, in one sentence'],
  ['todo', (v) => typeof v === 'string' && v.trim() !== '', 'the next step, in one sentence'],
  ['hand', (v) => v === undefined || typeof v === 'boolean', 'true when a person has to act'],
  ['retryAfter', (v) => v === undefined || (Number.isInteger(v) && v > 0), 'whole seconds'],
]
/** What is wrong with the element's own refusals. @param {any} all @returns {string[]} */
export function refusalsWrong(all) {
  if (!all || typeof all !== 'object' || Array.isArray(all)) return ['an object is needed: { "<code>": { "status", "whose", "taken", "means", "todo" } }']
  return Object.entries(all).flatMap(([code, r]) => [
    ...(/^[a-z]+(_[a-z]+)*$/.test(code) ? [] : [`“${code}”: a code is small latin words with _ between them`]),
    ...(Object.hasOwn(COMMON, code) ? [`“${code}” is a refusal of every native element: take it as it is, or give yours another name`] : []),
    ...REFUSAL.filter(([k, ok]) => !ok(r?.[k])).map(([k, , what]) => `“${code}”: “${k}” is ${what}`),
    ...Object.keys(r ?? {}).filter((k) => !REFUSAL.some(([name]) => name === k)).map((k) => `“${code}”: “${k}” is not known here`),
  ])
}

const dirs = (d) => { try { return readdirSync(d).filter((n) => !n.startsWith('.') && statSync(join(d, n)).isDirectory()).sort() } catch { return [] } }
const textOf = (f) => { try { return readFileSync(f, 'utf8').replace(/\r\n/g, '\n') } catch { return null } }
export const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2] }

/** What a folder of a tool is made of, in one number: it changes with any of its files. */
function hashOfFolder(dir) {
  const h = createHash('sha256')
  for (const f of readdirSync(dir).filter((n) => !n.startsWith('.') && n !== 'README.md').sort()) h.update(f).update('\0').update(readFileSync(join(dir, f), 'utf8').replace(/\r\n/g, '\n')).update('\0')
  return h.digest('hex').slice(0, 16)
}

/** The head and the parts of a version's page. @param {string} text */
export function readVersion(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/), head = Object.fromEntries((m?.[1] ?? '').split('\n').map((l) => l.match(/^(\w+):\s*(.*)$/)).filter(Boolean).map((x) => [/** @type {any} */ (x)[1], /** @type {any} */ (x)[2].trim()]))
  const part = (name) => (m?.[2] ?? '').split(/^## /m).find((p) => p.startsWith(`${name}\n`))?.slice(name.length + 1).trim() ?? ''
  return { version: head.version, date: head.date, title: head.title, tools: Object.fromEntries((head.tools ?? '').split(',').map((s) => s.trim().split(' ')).filter((x) => x.length === 2)), what: part('What'), added: changesIn(part('Added')), changed: changesIn(part('Changed')), removed: changesIn(part('Removed')), why: part('Why'), proof: part('Proof'), back: part('The way back') }
}

/**
 * @param {string} root the folder of the element
 * @returns {{ refusals: Record<string, import('../requests/refusals-common.mjs').Entry>, clock: boolean, addresses: string[], methods: Record<string, string[]>, groups: { name: string, what: string, tools: { name: string, dir: string, sheet: any, examples: any[], hash: string }[] }[], engines: { name: string, dir: string, sheet: any }[], versions: ReturnType<typeof readVersion>[], wrong: string[] }}
 */
export function readOwn(root) {
  const wrong = /** @type {string[]} */ ([]), at = (...p) => join(root, 'own', ...p)
  const json = (path) => {
    const t = textOf(at(path))
    if (t === null) { wrong.push(`own/${path} is missing`); return {} }
    try { return JSON.parse(t) } catch (e) { wrong.push(`own/${path} is not JSON: ${/** @type {any} */ (e).message}`); return {} }
  }
  const page = (path) => { if (!(textOf(at(path)) ?? '').trim()) wrong.push(`own/${path} is missing: whoever comes to this fork reads it first`) }
  const say = (where, ok, what) => { if (!ok) wrong.push(`own/${where}: ${what}`) }

  page('tools/README.md')
  page('engines/README.md')
  const engines = dirs(at('engines')).map((name) => {
    const dir = `engines/${name}`, sheet = json(`${dir}/engine.json`), file = `${dir}/engine.json`
    page(`${dir}/README.md`)
    say(dir, NAME.test(name) && sheet.name === name, 'the name in engine.json is the name of the folder')
    say(dir, existsSync(at(dir, 'call.mjs')), 'call.mjs is missing')
    for (const k of ['service', 'what']) say(file, typeof sheet[k] === 'string' && sheet[k].trim(), `“${k}” is missing`)
    say(file, PAYERS.includes(sheet.payer), `“payer” is one of ${PAYERS.join(', ')}`)
    say(file, sheet.payer === 'nobody' || /^[A-Z][A-Z0-9_]{1,63}$/.test(sheet.env ?? ''), '“env” names the variable of the key: somebody pays for this service')
    say(file, sheet.payer === 'nobody' || (Number.isFinite(sheet.price?.micros) && typeof sheet.price?.per === 'string'), '“price” is { "micros": millionths of a dollar, "per": "call" or the unit of the service }')
    say(file, DATE.test(sheet.changed ?? ''), '“changed” is the day the price and the model were checked')
    return { name, dir, sheet }
  })
  const names = new Set(engines.map((e) => e.name))
  const groups = dirs(at('tools')).map((group) => {
    const card = json(`tools/${group}/group.json`)
    page(`tools/${group}/README.md`)
    say(`tools/${group}`, NAME.test(group), 'a group is named by small latin letters, digits and dashes')
    say(`tools/${group}/group.json`, typeof card.what === 'string' && card.what.trim(), '“what” is missing')
    const tools = dirs(at('tools', group)).map((name) => {
      const dir = `tools/${group}/${name}`, file = `${dir}/tool.json`, sheet = json(file), examples = json(`${dir}/examples.json`)
      page(`${dir}/README.md`)
      say(dir, NAME.test(name) && sheet.name === name, 'the name in tool.json is the name of the folder')
      say(dir, existsSync(at(dir, 'run.mjs')), 'run.mjs is missing')
      for (const k of ['what', 'answer']) say(file, typeof sheet[k] === 'string' && sheet[k].trim(), `“${k}” is missing`)
      say(file, VERSION.test(sheet.version ?? ''), '“version” is three numbers, 1.0.0')
      say(file, DATE.test(sheet.changed ?? ''), '“changed” is a day, 2026-12-30')
      say(file, Array.isArray(sheet.engines), '“engines” is a list; an empty one when the tool needs no service')
      for (const e of sheet.engines ?? []) say(file, names.has(e), `there is no engine “${e}” in own/engines`)
      say(file, (sheet.needs ?? []).every((n) => NEEDS.includes(n)), `“needs” knows ${NEEDS.join(', ')}`)
      for (const w of strangeWords(sheet.input ?? {})) say(file, false, w)
      say(`${dir}/examples.json`, Array.isArray(examples) && examples.length, 'at least one example')
      for (const [i, x] of (Array.isArray(examples) ? examples : []).entries()) {
        for (const w of sheet.input ? wrongOf(sheet.input, x?.ask?.input ?? {}) : []) say(`${dir}/examples.json`, false, `example ${i + 1}: ${w}`)
        say(`${dir}/examples.json`, x?.when && x?.ask, `example ${i + 1}: { "when", "ask", "answer" }`)
        say(`${dir}/examples.json`, x?.answer !== undefined, `example ${i + 1} has no answer yet: npm run tool:try -- ${group}/${name} ${i + 1} --write`)
      }
      return { name, dir, sheet, examples: Array.isArray(examples) ? examples : [], hash: existsSync(at(dir)) ? hashOfFolder(at(dir)) : '' }
    })
    say(`tools/${group}`, tools.length, 'a group without a tool')
    return { name: group, what: card.what ?? '', tools }
  })
  const versions = (() => { try { return readdirSync(at('versions')) } catch { return [] } })().filter((f) => VERSION.test(f.replace(/\.md$/, ''))).map((f) => {
    const v = readVersion(textOf(at('versions', f)) ?? '')
    say(`versions/${f}`, `${v.version}.md` === f && DATE.test(v.date ?? '') && v.title, 'the head says version, date and title')
    for (const k of /** @type {const} */ (['what', 'why', 'proof', 'back'])) say(`versions/${f}`, v[k], `the part “## ${{ what: 'What', why: 'Why', proof: 'Proof', back: 'The way back' }[k]}” is empty`)
    return v
  }).sort((a, b) => newer(b.version, a.version))
  say('versions', versions.length, 'there is no version: npm run own:version -- 1.0.0 "<title>"')
  const refusals = existsSync(at('refusals.json')) ? json('refusals.json') : {}
  for (const w of refusalsWrong(refusals)) say('refusals.json', false, w)
  const clock = existsSync(at('clock.mjs'))
  say('clock.mjs', !clock || /^export (?:async )?(?:function|const) tick\b/m.test(textOf(at('clock.mjs')) ?? ''), 'it gives out `tick`: export async function tick({ at }) { … }')
  const addresses = (() => { try { return readdirSync(at('addresses')) } catch { return [] } })().filter((f) => f.endsWith('.mjs') && !f.endsWith('.test.mjs')).map((f) => f.slice(0, -4)).sort()
  if (addresses.length) page('addresses/README.md')
  const methods = /** @type {Record<string, string[]>} */ ({})
  for (const name of addresses) {
    say(`addresses/${name}.mjs`, NAME.test(name), 'an address is named by small latin letters, digits and dashes')
    say(`addresses/${name}.mjs`, !existsSync(join(root, 'app/api', name)), `/api/${name} is a door of every native element`)
    methods[name] = [...(textOf(at('addresses', `${name}.mjs`)) ?? '').matchAll(/^export const (GET|POST|PUT|PATCH|DELETE)\b/gm)].map((m) => m[1])
    say(`addresses/${name}.mjs`, methods[name].length, 'it gives out a method: export const POST = { tool, ask, answer }')
  }
  return { refusals, clock, addresses, methods, groups, engines, versions, wrong }
}

const PRIVATE = /<!-- private -->[\s\S]*?(?:<!-- \/private -->|$)/g
/**
 * The words of `own/INSTRUCTION.md` that anybody may read. What stands between `<!-- private -->` and `<!-- /private -->` is for the agent alone: the
 * site says that something is there and never prints it. A mark that is not closed hides everything after it.
 * @param {string} text @param {string} [instead] what stands in its place
 */
export const openWords = (text, instead = '') => text.replace(PRIVATE, () => instead)
