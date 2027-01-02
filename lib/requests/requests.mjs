// ONE REQUEST FROM THE DOOR TO THE JOURNAL. The doors under app/api/callers are thin: everything they do is here, and it is the same for every native element.
//   1 the envelope is read   2 the tool is found by its folder   3 the input is held against the sheet   4 the key of whoever pays is taken   5 the tool works, its engine calls the service
//   6 the answer leaves, one line goes into the journal
// What natives differ by comes from outside: `groups` (own/tools) and `engines` (own/engines).
// 🔒 A tool does not know who asks, unless its sheet says `needs: ["who"]`: then it gets the id behind the key, and nobody can send another one.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { hashOf, INPUT_MAX, newNumber, numberOk, readAsk, viewOf } from './envelope.mjs'
import { createEvents, EVENTS } from './events.mjs'
import { ceilQuarter, createJournal, floorQuarter } from './journal.mjs'
import { createKeeper } from './keeper.mjs'
import { REFUSALS, refusal, Refusal, refusalOf } from './refusals.mjs'
import { filled, wrongOf } from './schema.mjs'
import { byOrder, handsOf, totalOf } from './totals.mjs'

const DAY = 86_400_000
/** How many may wait for one tool, when its sheet does not say. */
const QUEUE = 50

/** @typedef {{ name: string, what: string, version: string, changed: string, engines: string[], input: any, answer: string, wait?: number, seats?: number, queue?: number, max?: number, kind?: string, needs?: string[], erase?: string[], events?: { name: string, what: string }[] }} Sheet */
/** @typedef {{ sheet: Sheet, examples: any[], run: (o: any) => any, check?: (o: any) => any, look?: (o: any) => any }} Tool */
/** @typedef {{ what: string, tools: Record<string, Tool> }} Group */
/** @typedef {{ sheet: any, call: (o: { ask: any, key: string | null, model: string | null, signal: AbortSignal }) => Promise<any> }} Engine */

const has = (o, k) => (typeof k === 'string' && Object.hasOwn(o, k) ? o[k] : null)
/** The asker, for a tool that keeps something of each one; for any other tool nothing at all. @param {Tool | null} tool @param {string} who */
const asker = (tool, who) => (tool?.sheet.needs?.includes('who') ? { who } : {})

/**
 * @param {{ dir: string, self?: string | null, groups: Record<string, Group>, engines: Record<string, Engine>, versions?: any[], keyOf: (who: string, sheet: any) => Promise<any>, tell?: (who: string, door: string, body: any) => Promise<unknown>, ledger?: (line: any) => void, now?: () => number, log?: (line: string) => void }} o
 *   dir: where the requests lie, <SERVICE_DATA_DIR>/requests; tell: knocks at a door of the asker; ledger: the node's line of paid calls
 */
export function createRequests({ dir, self = null, groups, engines, versions = [], keyOf, tell = async () => {}, ledger = () => {}, now = Date.now, log = console.log }) {
  const toolAt = (full) => { const [g, t] = full.split('/'); return /** @type {Tool | null} */ (has(has(groups, g)?.tools ?? {}, t)) }
  const eventNames = () => [...Object.keys(EVENTS), ...Object.entries(groups).flatMap(([g, it]) => Object.values(it.tools).flatMap((t) => (t.sheet.events ?? []).map((e) => `${g}/${e.name}`)))]
  const journal = createJournal({ dir, now, log })
  const events = createEvents({ dir, names: eventNames, tell, now, log })

  /** Step 5: the tool works. Never throws: a refusal is an end like any other, with what was spent on the way to it. */
  async function carryOut(r, tool, hands) {
    const [group] = r.tool.split('/'), main = tool.sheet.engines[0] ?? null
    const spent = r.spent ?? { engine: main, model: main ? engines[main]?.sheet.model ?? null : null, micros: 0, payer: 'nobody' }
    const engine = async (ask, name = main) => {
      const it = /** @type {Engine | null} */ (has(engines, name))
      if (!it || !tool.sheet.engines.includes(name)) throw new Error(`the sheet of ${r.tool} names no engine “${name}”`)
      const key = await keyOf(r.who, it.sheet), service = it.sheet.service ?? name
      if (!key.ok) throw new Refusal(key.code, key)
      const began = now(), seconds = it.sheet.limit ?? 120, limit = AbortSignal.timeout(seconds * 1000)
      let out = null, fell = /** @type {any} */ (null)
      try { out = await it.call({ ask, key: key.key, model: it.sheet.model ?? null, signal: AbortSignal.any([hands.signal, limit]) }) } catch (e) {
        fell = limit.aborted && !hands.signal.aborted ? new Refusal('service_silent', { why: `${service} did not answer in ${seconds} seconds` }) : e
      }
      const micros = Number.isFinite(out?.micros) ? Math.round(out.micros) : fell || key.payer === 'nobody' ? 0 : it.sheet.price?.per === 'call' ? it.sheet.price.micros : null
      spent.engine = name
      spent.model = out?.model ?? it.sheet.model ?? null
      spent.micros = spent.micros === null || micros === null ? null : spent.micros + micros
      if (key.payer !== 'nobody') {
        spent.payer = key.payer
        ledger({ who: self ?? 'native', provider: service, endpoint: r.tool, model: spent.model, for: r.who, payer: key.payer === 'asker' ? 'own' : 'owner', ok: !fell, reason: fell?.code, message: fell ? String(fell.message ?? fell) : undefined, ms: now() - began, costMicros: micros ?? undefined })
      }
      hands.spent({ ...spent })
      if (fell instanceof Refusal && ['key_refused', 'no_money'].includes(fell.code) && key.payer === 'owner') throw new Refusal(fell.code, { whose: 'architect', ...fell.more })
      if (fell) throw fell
      return out?.answer
    }
    try {
      const { spent: _, ...given } = hands
      const out = await tool.run({ input: r.input, number: r.number, at: r.at, tz: r.tz, ...asker(tool, r.who), kept: r.kept, engine, ...given, event: (name, note) => events.say(r.who, `${group}/${name}`, { ...(r.number ? { number: r.number } : {}), ...(note ? { note } : {}) }) })
      return Number.isFinite(out?.wait) ? { wait: out.wait, answer: out.answer } : { end: { ok: true, answer: out ?? null, ...spent } }
    } catch (e) { return { end: { ok: false, refusal: refusalOf(e), ...spent } } }
  }

  const keeper = createKeeper({
    dir, now, log,
    toolOf: (full) => toolAt(full)?.sheet ?? null,
    work: (r, hands) => carryOut(r, /** @type {Tool} */ (toolAt(r.tool)), hands),
    over: (r, again) => {
      const [group, tool] = r.tool.split('/'), end = /** @type {any} */ (r.end)
      if (!again || !journal.has(r.who, r.number, true)) journal.write({ at: now(), who: r.who, order: r.order ?? undefined, group, tool, v: r.version, engine: end.engine ?? undefined, model: end.model ?? undefined, end: end.ok ? 'ok' : end.refusal.code, ms: end.ms, micros: end.micros === undefined ? 0 : end.micros, payer: end.payer ?? 'nobody', number: r.number })
      if (r.tell || r.starts > 1 || again) events.say(r.who, 'job.ended', { number: r.number })
    },
  })

  const baseOf = (who) => `/api/callers/${who}`
  const answer = (r) => viewOf(r, baseOf(r.who))
  const refused = (code, more, number = null) => ({ status: REFUSALS[code].status, body: { ok: false, number, refusal: refusal(code, more) } })
  /** A number that was already taken: its own request, or why there is nothing to give. */
  const known = (who, number, hash) => {
    const had = keeper.find(who, number)
    if (had) return had.hash === hash ? { r: had } : { no: refused('other_input', {}, number) }
    return journal.has(who, number) ? { no: refused('answer_gone', {}, number) } : null
  }

  return {
    /** A request: the answer, a refusal, or a number to look at later. @param {string} who @param {string} group @param {string} name @param {any} body @returns {Promise<{ status: number, body: any }>} */
    async ask(who, group, name, body) {
      const began = now(), shelf = /** @type {Group | null} */ (has(groups, group)), tool = /** @type {Tool | null} */ (shelf && has(shelf.tools, name)), full = `${group}/${name}`
      const { ask, wrong } = readAsk(body), number = ask.number
      /** A refusal before the work: it is written down without its number, for the number is still free. */
      const no = (code, more = {}) => {
        const sheet = tool?.sheet
        journal.write({ at: now(), who, order: wrong.length ? undefined : ask.order ?? undefined, group: shelf ? group : '-', tool: tool ? name : '-', v: sheet?.version, engine: more.engine, end: code, ms: now() - began, micros: 0, payer: more.whose === 'architect' ? 'owner' : 'nobody' })
        return refused(code, more, numberOk(number) ? number : null)
      }
      if (!shelf) return no('no_tool', { why: `there is no group “${String(group).slice(0, 40)}”: ${Object.keys(groups).length ? `there are ${Object.keys(groups).join(', ')}` : 'this element has no tool yet'}` })
      if (!tool) return no('no_tool', { why: `“${group}” has no tool “${String(name).slice(0, 40)}”: it has ${Object.keys(shelf.tools).join(', ')}` })
      const { sheet } = tool
      if (wrong.length) return no('bad_request', { why: wrong.join('; ') })
      const size = JSON.stringify(ask.input).length, max = sheet.max ?? INPUT_MAX
      if (size > max) return no('too_big', { why: `the input is ${size} characters long, ${full} takes ${max}` })
      const bad = wrongOf(sheet.input, ask.input)
      if (bad.length) return no('bad_request', { why: bad.join('; ') })
      if (sheet.needs?.includes('tz') && !ask.tz) return no('no_zone')
      const input = filled(sheet.input, ask.input), hash = hashOf(full, input), stay = (ask.wait ?? sheet.wait ?? 0) * 1000
      const often = sheet.kind === 'often'
      const seen = number && !often ? known(who, number, hash) : null
      if (seen?.no) return seen.no
      if (seen?.r) { keeper.pump(); return answer(await keeper.wait(who, number, stay) ?? seen.r) }
      for (const e of sheet.engines) { const key = await keyOf(who, engines[e].sheet); if (!key.ok) return no(key.code, { ...key, engine: e }) }
      if (tool.check) {
        let why = null
        try { why = await tool.check({ input, at: ask.at, tz: ask.tz, ...asker(tool, who) }) } catch (e) { const r = refusalOf(e); return no(r.code, r) }
        if (why) return no('bad_request', { why })
      }
      if (often) {
        const r = { who, number: null, tool: full, input, order: ask.order, at: ask.at, tz: ask.tz, kept: null, spent: null }, dumb = () => {}
        const out = /** @type {any} */ (await carryOut(r, tool, { signal: new AbortController().signal, keep: dumb, spent: dumb, ready: dumb, give: () => false, file: () => { throw new Error('a tool of the kind “often” gives no files') } }))
        const end = { ...(out.end ?? { ok: true, answer: out.answer ?? null }), ms: now() - began }
        journal.count({ at: now(), who, group, tool: name, v: sheet.version, engine: end.engine ?? undefined, model: end.model ?? undefined, end: end.ok ? 'ok' : end.refusal.code, ms: end.ms, micros: end.micros ?? 0, payer: end.payer ?? 'nobody' })
        return answer({ ...r, state: end.ok ? 'done' : 'refused', version: sheet.version, end })
      }
      if (keeper.queued(full) >= (sheet.queue ?? QUEUE)) return no('busy', { why: `${sheet.queue ?? QUEUE} requests wait for ${full} already` })
      // somebody may have come with the same number while the key was looked for
      const twin = number ? known(who, number, hash) : null
      if (twin?.no) return twin.no
      const taken = number ?? newNumber(now())
      if (!twin) keeper.take({ number: taken, who, tool: full, version: sheet.version, input, order: ask.order, at: ask.at, tz: ask.tz, hash })
      return answer(/** @type {any} */ (await keeper.wait(who, taken, stay)))
    },

    /** Where a request stands. For a tool that waits for the world this is the moment to look outside: it answers at once and works on by itself. */
    look(who, number) {
      const r = numberOk(number) ? keeper.find(who, number) : null
      if (!r) return refused(numberOk(number) && journal.has(who, number) ? 'answer_gone' : 'no_number', {}, numberOk(number) ? number : null)
      if (!r.end) { const tool = toolAt(r.tool); keeper.pump(); if (r.state === 'waiting') tool?.look?.({ number, input: r.input, ...asker(tool, who), kept: r.kept, give: (item) => keeper.give(who, number, item) }) }
      return answer(keeper.find(who, number) ?? r)
    },
    stop(who, number) {
      const r = numberOk(number) ? keeper.stop(who, number) : null
      return r ? answer(r) : refused('no_number', {}, numberOk(number) ? number : null)
    },
    fileOf: (who, number, name) => (numberOk(number) ? keeper.fileOf(who, number, name) : null),

    /** Everybody's total. @param {number} from @param {number} to moments; they are widened to whole quarters of an hour */
    totals(from, to) {
      const a = floorQuarter(from), b = ceilQuarter(to)
      return { ok: true, ...totalOf({ rows: journal.rows(a, b), hands: handsOf(journal.lines(now() - 2 * DAY, now() + 1)), working: keeper.working(), from: a, to: b }) }
    },
    /** One asker's own total, with its own matters. @param {string} who @param {number} from @param {number} to */
    totalsOf(who, from, to) {
      const a = floorQuarter(from), b = ceilQuarter(to), rows = journal.rows(a, b).filter((r) => r.who === who)
      const { callers, ...t } = totalOf({ rows, hands: handsOf(journal.lines(now() - 2 * DAY, now() + 1, who)), working: keeper.working(who), from: a, to: b })
      return { ok: true, who, ...t, payers: callers[0]?.payers ?? {}, groups: callers[0]?.groups ?? [], orders: byOrder(journal.lines(a, b, who)) }
    },
    /** One asker's own requests, the newest first; `look` is given while the request is still kept. @param {string} who @param {{ from: number, to: number, limit?: number }} o */
    history(who, { from, to, limit = 100 }) {
      const lines = journal.lines(from, to, who).reverse()
      return {
        ok: true, who, from: new Date(from).toISOString(), to: new Date(to).toISOString(), more: lines.length > limit,
        requests: lines.slice(0, limit).map(({ at, who: _, number, ...l }) => ({ at: new Date(at).toISOString(), ...(number ? { number } : {}), ...l, ...(number && keeper.find(who, number) ? { look: `${baseOf(who)}/jobs/${number}` } : {}) })),
      }
    },
    /** The keys of one asker, engine by engine: which doors are open to it and what opens the rest. @param {string} who */
    async access(who) {
      const out = []
      for (const [engine, it] of Object.entries(engines)) {
        const key = await keyOf(who, it.sheet), used = Object.entries(groups).filter(([, g]) => Object.values(g.tools).some((t) => t.sheet.engines.includes(engine))).map(([g]) => g)
        out.push({ engine, service: it.sheet.service ?? engine, page: it.sheet.keys ?? null, open: key.ok, ...(key.ok ? { payer: key.payer } : { refusal: refusal(key.code, key) }), groups: used })
      }
      return { ok: true, who, engines: out }
    },

    wanted: (who) => ({ ok: true, who, ...events.wanted(who), events: eventNames() }),
    want(who, body) {
      const r = events.set(who, body)
      return 'wrong' in r ? refused('bad_request', { why: r.wrong.join('; ') }) : { status: 200, body: { ok: true, who, ...r } }
    },
    came: (who, after) => ({ ok: true, who, ...events.wanted(who), came: events.since(who, after) }),
    announce: (event, more) => events.all(event, more),

    /** What this element gives: everything an asker needs before its first request. */
    contract: () => ({
      ok: true, element: self, version: versions[0]?.version ?? '0.0.0',
      groups: Object.entries(groups).map(([group, g]) => ({ group, what: g.what, tools: Object.values(g.tools).map((t) => ({ ...t.sheet, ask: `POST /api/callers/<you>/tools/${group}/${t.sheet.name}`, examples: t.examples })) })),
      engines: Object.entries(engines).map(([engine, { sheet: { service, what, price, payer, fallback, keys } }]) => ({ engine, service, what, price, payer, fallback, keys })),
      events: eventNames(),
      refusals: Object.entries(REFUSALS).map(([code, r]) => ({ code, ...r })),
    }),
    versions: () => versions,

    /** At the start of the server: old records are removed, those who asked to hear of a new version are told, interrupted requests go on. */
    resume() {
      keeper.sweep()
      journal.sweep()
      const file = join(dir, 'version.txt'), version = versions[0]?.version ?? '0.0.0'
      let had = ''
      try { had = readFileSync(file, 'utf8').trim() } catch { /* the first start */ }
      if (had !== version) {
        mkdirSync(dir, { recursive: true })
        writeFileSync(file, `${version}\n`)
        if (had) events.all('contract.changed', { note: version })
      }
      return keeper.pump()
    },
    journal,
    keeper,
  }
}
