// THE KEEPER OF REQUESTS: a request is a file from the moment it is taken until a day after its end.
//   now/<asker>/<number>.json            what is in work, with everything a restart needs
//   ended/<UTC day>/<asker>/<number>…    what ended: its words, its answer, the files of the answer.
//                                        A day folder older than yesterday is removed whole
// 🔒 One number is one request: asked twice, whatever happened between, the work is done once.
//    The asker repeats what it did not hear the answer to, and nothing goes out or is paid twice.
// 🔒 A cut in the middle is ordinary. What ran when the power went off is begun again with what it had kept (`kept`).
//    So before an act outside, a tool writes down that it is about to do it (`keep({ sending: id })`, which throws when the request
//    was stopped meanwhile) and, begun again, first asks the outside world whether it was done.
// 🔒 No timer here begins work. Work goes on when somebody asks or looks, when another request ends, or when the server starts.
// States: queued · working · waiting (the tool has done its part and waits for the world until a moment; it holds no seat)
//         · done · refused · stopped.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { refusal, Refusal, refusalOf } from './refusals.mjs'

/** @typedef {{ ok: boolean, answer?: any, refusal?: any, engine?: string | null, model?: string | null, micros?: number | null, payer?: string | null, ms: number }} End */
/** @typedef {{ number: string, who: string, tool: string, version: string, input: any, order: string | null, at: string | null, tz: string | null, hash: string, state: string, born: number, changed: number, ready: number | null, until?: number | null, kept: any, spent: any, files: any[], items: any[], soFar?: any, owner: number | null, starts: number, tell: boolean, end: End | null }} Kept */
/** @typedef {{ signal: AbortSignal, keep: (kept: any) => void, spent: (spent: any) => void, ready: (moment: number) => void, file: (name: string, bytes: Uint8Array | string, type: string) => void, give: (item: any) => boolean }} Hands */

const OVER = new Set(['done', 'refused', 'stopped'])
const WHO = /^[a-z0-9][a-z0-9-]{0,39}$/
const FILE = /^[a-z0-9][a-z0-9._-]{0,79}$/
const DAY_NAME = /^\d{4}-\d{2}-\d{2}$/
const DAY = 86_400_000
const BEAT = 30_000
/** A request whose process has given no sign for this long belongs to nobody. */
const DEAD = 120_000
/** A request that brings the process down is not begun for ever. */
const STARTS = 5
const ITEMS = 50

export const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10) // @node — day folders go by UTC, an asker's own day is counted from quarter hours
/** A disk may not tell “A” from “a”: a number with capitals carries its own mark. @param {string} number */
const nameOf = (number) => (/[A-Z]/.test(number) ? `${number.toLowerCase()}~${createHash('sha256').update(number).digest('hex').slice(0, 8)}` : number)
const names = (dir) => { try { return readdirSync(dir) } catch { return [] } }
const readAt = (file) => { try { return /** @type {Kept} */ (JSON.parse(readFileSync(file, 'utf8'))) } catch { return null } }
const alive = (pid) => { try { process.kill(pid, 0); return true } catch (e) { return e?.code === 'EPERM' } }

/**
 * @param {{ dir: string, toolOf: (tool: string) => { seats?: number, erase?: string[] } | null, work: (r: Kept, hands: Hands) => Promise<{ end: Omit<End, 'ms'> } | { wait: number, answer?: any }>, over?: (r: Kept, again: boolean) => void, now?: () => number, log?: (line: string) => void }} o
 *   work: carries one request and never throws;
 *   over: told once when a request ended (`again`: after a cut, look first whether it was told already)
 */
export function createKeeper({ dir, toolOf, work, over = () => {}, now = Date.now, log = console.log }) {
  /** What this very process carries. @type {Map<string, { stop: AbortController, ended: Promise<void> }>} */
  const here = new Map()
  const id = (who, number) => `${who} ${number}`
  const NOW = join(dir, 'now'), ENDED = join(dir, 'ended')
  const inWork = (who, number) => join(NOW, who, `${nameOf(number)}.json`)
  const folderOf = (file) => file.slice(0, -'.json'.length)
  const put = (file, r) => {
    mkdirSync(dirname(file), { recursive: true })
    const next = `${file}.${process.pid}.tmp`
    writeFileSync(next, JSON.stringify(r))
    renameSync(next, file)
  }
  /** Where a request lies now: in work, or ended today or yesterday. */
  const placeOf = (who, number) => {
    if (!WHO.test(who)) return null
    for (const file of [inWork(who, number), ...[now(), now() - DAY].map((t) => join(ENDED, dayOf(t), who, `${nameOf(number)}.json`))]) {
      const r = readAt(file)
      if (r) return { r, file }
    }
    return null
  }
  /** Changed only while it has not ended: a stop said meanwhile stands. @returns {Kept | null} */
  const change = (who, number, patch) => {
    const file = inWork(who, number), had = readAt(file)
    if (!had || OVER.has(had.state)) return null
    const next = { ...had, ...patch, changed: now() }
    put(file, next)
    return next
  }
  const all = () => names(NOW).filter((w) => WHO.test(w)).flatMap((who) => names(join(NOW, who)).filter((f) => f.endsWith('.json')).map((f) => readAt(join(NOW, who, f))).filter(Boolean))
  const carried = (r) => here.has(id(r.who, r.number)) || (r.owner !== null && r.owner !== process.pid && alive(r.owner) && now() - r.changed < DEAD)

  /** The end is written first, told second, moved last: a cut at any point is seen at the next start and finished. */
  function settle(r, again = false) {
    over(r, again)
    const from = inWork(r.who, r.number), to = join(ENDED, dayOf(now()), r.who, `${nameOf(r.number)}.json`)
    mkdirSync(dirname(to), { recursive: true })
    if (existsSync(folderOf(from))) renameSync(folderOf(from), folderOf(to))
    renameSync(from, to)
  }
  function finish(who, number, state, end) {
    const file = inWork(who, number), had = readAt(file)
    if (!had || OVER.has(had.state)) return null
    const gone = new Set(toolOf(had.tool)?.erase ?? [])
    const input = gone.size && had.input ? Object.fromEntries(Object.entries(had.input).filter(([k]) => !gone.has(k))) : had.input
    const r = { ...had, state, input, kept: null, owner: process.pid, changed: now(), end: { ...end, ms: now() - had.born } }
    put(file, r)
    settle(r)
    return r
  }

  async function carry(r) {
    const { who, number } = r, stop = new AbortController()
    let told = () => {}
    here.set(id(who, number), { stop, ended: new Promise((ok) => { told = () => ok(undefined) }) })
    const beat = setInterval(() => { if (!change(who, number, {})) stop.abort(new Refusal('stopped')) }, BEAT)
    beat.unref?.()
    /** @type {Hands} */
    const hands = {
      signal: stop.signal,
      keep: (kept) => { if (!change(who, number, { kept })) throw new Refusal('stopped') },
      spent: (spent) => { change(who, number, { spent }) },
      ready: (moment) => { change(who, number, { ready: Math.round(moment) }) },
      file: (name, bytes, type) => {
        if (!FILE.test(name)) throw new Error(`a file of an answer has a plain name, not “${name}”`)
        const had = readAt(inWork(who, number))
        if (!had || OVER.has(had.state)) throw new Refusal('stopped')
        const folder = folderOf(inWork(who, number))
        mkdirSync(folder, { recursive: true })
        writeFileSync(join(folder, name), bytes)
        change(who, number, { files: [...had.files.filter((f) => f.name !== name), { name, type, bytes: Buffer.byteLength(bytes) }] })
      },
      give: (item) => api.give(who, number, item),
    }
    let out
    try { out = await work(r, hands) } catch (e) { out = { end: { ok: false, refusal: refusalOf(e) } } }
    clearInterval(beat)
    if ('wait' in out && out.wait > now()) change(who, number, { state: 'waiting', until: Math.round(out.wait), owner: null, ...(out.answer === undefined ? {} : { soFar: out.answer }) })
    else {
      const end = 'end' in out ? out.end : { ok: true, answer: out.answer ?? null }
      const done = finish(who, number, end.ok ? 'done' : 'refused', end)
      if (done && !end.ok) log(`[requests] ${who}: ${r.tool} ${number} → ${end.refusal.code}`)
    }
    here.delete(id(who, number))
    told()
    pump()
  }

  /** Begins whatever may begin. @returns {number} how many were begun */
  function pump() {
    const list = all().sort((a, b) => a.born - b.born || (a.number < b.number ? -1 : 1)), taken = new Map()
    for (const r of list) if (r.state === 'working' && carried(r)) taken.set(r.tool, (taken.get(r.tool) ?? 0) + 1)
    let began = 0
    for (const r of list) {
      if (carried(r)) continue
      if (OVER.has(r.state)) { settle(r, true); continue }
      const tool = toolOf(r.tool)
      if (r.state === 'waiting') { if ((r.until ?? 0) <= now()) finish(r.who, r.number, 'done', { ok: true, answer: r.soFar ?? null, ...r.spent }); continue }
      if (!tool || r.starts >= STARTS) {
        const why = tool ? `it was begun ${STARTS} times and never came to an end` : `this element does not give “${r.tool}” any more`
        finish(r.who, r.number, 'refused', { ok: false, refusal: refusal(tool ? 'broken' : 'no_tool', { why }), ...r.spent })
        continue
      }
      if ((taken.get(r.tool) ?? 0) >= (tool.seats ?? 1)) continue
      taken.set(r.tool, (taken.get(r.tool) ?? 0) + 1)
      const next = change(r.who, r.number, { state: 'working', owner: process.pid, starts: r.starts + 1 })
      if (next) { began += 1; void carry(next) }
    }
    return began
  }

  let swept = ''
  /** The words of a request and its answer go a day after its end, at the latest two. */
  function sweep() {
    const today = dayOf(now())
    if (swept === today) return
    swept = today
    for (const d of names(ENDED)) if (DAY_NAME.test(d) && d < dayOf(now() - DAY)) rmSync(join(ENDED, d), { recursive: true, force: true })
  }

  const api = {
    pump,
    sweep,
    find: (who, number) => placeOf(who, number)?.r ?? null,
    /** How many wait for a seat of this tool. */
    queued: (tool) => all().filter((r) => r.tool === tool && r.state === 'queued').length,
    working: (who) => all().filter((r) => !who || r.who === who).length,
    /** @param {{ number: string, who: string, tool: string, version: string, input: any, order: string | null, at: string | null, tz: string | null, hash: string }} r */
    take(r) {
      sweep()
      put(inWork(r.who, r.number), { ...r, state: 'queued', born: now(), changed: now(), ready: null, kept: null, spent: null, files: [], items: [], owner: null, starts: 0, tell: false, end: null })
      pump()
    },
    /** Waits for the end so many milliseconds; whoever leaves without it is told when it comes. @returns {Promise<Kept | null>} */
    async wait(who, number, ms) {
      const until = Date.now() + ms
      let r = api.find(who, number)
      while (r && ['queued', 'working'].includes(r.state) && Date.now() < until) {
        const pause = new Promise((ok) => setTimeout(ok, Math.min(200, Math.max(1, until - Date.now()))))
        await Promise.race([here.get(id(who, number))?.ended ?? pause, pause])
        r = api.find(who, number)
      }
      if (r && !OVER.has(r.state) && !r.tell) r = change(who, number, { tell: true }) ?? api.find(who, number)
      return r
    },
    /** Something came from the world for a request that waits; a late one is taken too, while the words live. The same one twice is one. */
    give(who, number, item) {
      const place = placeOf(who, number)
      if (!place || !item?.id || ['refused', 'stopped'].includes(place.r.state) || place.r.items.some((x) => x.id === item.id) || place.r.items.length >= ITEMS) return false
      put(place.file, { ...place.r, items: [...place.r.items, item] })
      return true
    },
    stop(who, number) {
      const had = api.find(who, number)
      if (!had || OVER.has(had.state)) return had
      const r = finish(who, number, 'stopped', { ok: false, refusal: refusal('stopped'), ...had.spent })
      here.get(id(who, number))?.stop.abort(new Refusal('stopped'))
      return r ?? api.find(who, number)
    },
    /** A file of an answer: where it lies and what it is. @returns {{ path: string, type: string, bytes: number } | null} */
    fileOf(who, number, name) {
      const place = placeOf(who, number), f = place?.r.files.find((x) => x.name === name)
      return place && f ? { path: join(folderOf(place.file), f.name), type: f.type, bytes: f.bytes } : null
    },
  }
  return api
}
