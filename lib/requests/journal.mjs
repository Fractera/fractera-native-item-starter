// THE JOURNAL: one line for a request, without a word of what was asked or answered.
//   lines/<UTC day>.jsonl   { at, who, order?, group, tool, v, engine?, model?, end, ms, micros, payer, number? }   90 days
//   sums/<UTC day>.json     a closed day folded once: by the quarter of an hour, so that any time zone of the world gets its own day.
//                           Kept for ever
// `end` is “ok” or the code of a refusal. `micros` are millionths of a dollar; null means that the engine did not say what it cost.
// `number` stands only in a line whose request took it: a number found here is a number that must not be paid again.
// A tool of thousands of small calls (“kind”: “often”) leaves a line of sums for a minute (`n`), never a line for a call.
// 🔒 Lines are only added, each by one write. A cut can break the last one alone:
// the next writer begins on a new line, a reader steps over what it cannot read.
import { appendFileSync, closeSync, existsSync, fstatSync, mkdirSync, openSync, readdirSync, readFileSync, readSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { dayOf } from './keeper.mjs'

/** @typedef {{ at: number, who: string, order?: string | null, group: string, tool: string, v?: string, engine?: string | null, model?: string | null, end: string, ms: number, micros: number | null, payer?: string, number?: string, n?: number }} Line */
/** @typedef {{ q: number, who: string, group: string, tool: string, end: string, payer: string, n: number, ms: number, micros: number, unpriced: number, last: number }} Row */

export const QUARTER = 900_000
const DAY = 86_400_000
const LINES_LIVE = 90 * DAY
/** A day is folded a little after its end: a line of its last second is still on its way. */
const GRACE = 600_000
const FILE = /^(\d{4}-\d{2}-\d{2})\.jsonl$/

export const floorQuarter = (ms) => Math.floor(ms / QUARTER) * QUARTER
export const ceilQuarter = (ms) => Math.ceil(ms / QUARTER) * QUARTER

/** Adds a line to the rows. @param {Map<string, Row>} rows @param {Line} l */
export function fold(rows, l) {
  const q = floorQuarter(l.at), payer = l.payer ?? 'nobody', key = [q, l.who, l.group, l.tool, l.end, payer].join(' ')
  const r = rows.get(key) ?? { q, who: l.who, group: l.group, tool: l.tool, end: l.end, payer, n: 0, ms: 0, micros: 0, unpriced: 0, last: 0 }
  const n = l.n ?? 1
  r.n += n
  r.ms += l.ms ?? 0
  r.micros += l.micros ?? 0
  if (l.micros === null) r.unpriced += n
  r.last = Math.max(r.last, l.at)
  rows.set(key, r)
}

/** @param {{ dir: string, now?: () => number, log?: (line: string) => void }} o */
export function createJournal({ dir, now = Date.now, log = console.log }) {
  const LINES = join(dir, 'lines'), SUMS = join(dir, 'sums')
  const fileOf = (day) => join(LINES, `${day}.jsonl`), sumsOf = (day) => join(SUMS, `${day}.json`)
  const names = (d) => { try { return readdirSync(d) } catch { return [] } }
  const days = () => names(LINES).map((f) => f.match(FILE)?.[1]).filter(Boolean).sort()

  /** The files this process has looked at the end of: a cut leaves half a line behind. */
  const whole = new Set()
  function endsWhole(file) {
    let fd
    try { fd = openSync(file, 'r') } catch { return true }
    try { const { size } = fstatSync(fd), last = Buffer.alloc(1); return size === 0 || (readSync(fd, last, 0, 1, size - 1), last[0] === 10) } finally { closeSync(fd) }
  }
  /** @param {Line} line */
  function write(line) {
    const file = fileOf(dayOf(line.at))
    try {
      if (!whole.has(file)) { mkdirSync(LINES, { recursive: true }); if (!endsWhole(file)) appendFileSync(file, '\n'); whole.add(file) }
      const { at, who, number, ...rest } = line
      appendFileSync(file, `${JSON.stringify({ at, who, ...rest, ...(number ? { number } : {}) })}\n`)
    } catch (e) { log(`[journal] a line is lost: ${String(/** @type {any} */ (e)?.message ?? e).slice(0, 160)}`) }
  }

  // ── the often ones: sums of a minute ──
  /** @type {Map<string, Line>} */
  const minute = new Map()
  /** @type {any} */
  let bell = null
  function flush() {
    clearTimeout(bell)
    bell = null
    for (const l of minute.values()) write({ ...l, at: now() })
    minute.clear()
  }
  /** @param {Line} line */
  function count(line) {
    const key = [line.who, line.group, line.tool, line.v, line.end, line.payer].join(' '), had = minute.get(key)
    minute.set(key, had ? { ...had, n: (had.n ?? 1) + 1, ms: had.ms + line.ms, micros: had.micros === null || line.micros === null ? null : had.micros + line.micros } : { ...line, n: 1 })
    if (!bell) { bell = setTimeout(flush, 60_000); bell.unref?.() }
  }

  const parse = (text) => text.split('\n').flatMap((l) => { if (!l) return []; try { const x = JSON.parse(l); return Number.isFinite(x?.at) && x.who ? [/** @type {Line} */ (x)] : [] } catch { return [] } })
  const linesOf = (day) => { try { return parse(readFileSync(fileOf(day), 'utf8')) } catch { return [] } }

  // ── an open day is read on from where the last reading stopped: another process may write into the same file ──
  /** @type {Map<string, { offset: number, rows: Map<string, Row> }>} */
  const open = new Map()
  function openDay(day) {
    const had = open.get(day) ?? { offset: 0, rows: new Map() }
    open.set(day, had)
    let fd
    try { fd = openSync(fileOf(day), 'r') } catch { return had.rows }
    try {
      const { size } = fstatSync(fd)
      if (size > had.offset) {
        const more = Buffer.alloc(size - had.offset)
        readSync(fd, more, 0, more.length, had.offset)
        const end = more.lastIndexOf(10) + 1
        for (const l of parse(more.subarray(0, end).toString('utf8'))) fold(had.rows, l)
        had.offset += end
      }
    } finally { closeSync(fd) }
    return had.rows
  }
  /** A closed day is folded once and read from its sums ever after. @returns {Iterable<Row>} */
  function rowsOf(day) {
    try { return JSON.parse(readFileSync(sumsOf(day), 'utf8')).rows } catch { /* not folded yet */ }
    if (now() < Date.parse(`${day}T00:00:00Z`) + DAY + GRACE) return openDay(day).values()
    const rows = new Map()
    for (const l of linesOf(day)) fold(rows, l)
    open.delete(day)
    if (rows.size) {
      try {
        mkdirSync(SUMS, { recursive: true })
        const next = `${sumsOf(day)}.${process.pid}.tmp`
        writeFileSync(next, JSON.stringify({ day, rows: [...rows.values()] }))
        renameSync(next, sumsOf(day))
      } catch (e) { log(`[journal] ${day} is not folded: ${String(/** @type {any} */ (e)?.message ?? e).slice(0, 160)}`) }
    }
    return rows.values()
  }
  /** The days of a time asked for, from the first one there is. */
  const between = (from, to) => {
    const first = [names(SUMS).filter((f) => f.endsWith('.json')).sort()[0]?.slice(0, 10), days()[0]].filter(Boolean).sort()[0], out = []
    if (first) for (let t = Date.parse(`${[dayOf(from), first].sort()[1]}T00:00:00Z`); t < to; t += DAY) out.push(dayOf(t))
    return out
  }

  // ── the numbers that were taken: a repeat after its words are erased is told so and never paid again ──
  const known = new Set(), read = new Set()

  return {
    write,
    count,
    flush,
    /** Folded rows whose quarter lies in [from, to). @param {number} from @param {number} to @returns {Row[]} */
    rows(from, to) {
      flush()
      const out = []
      for (const day of between(from, to)) for (const r of rowsOf(day)) if (r.q >= from && r.q < to) out.push(r)
      return out
    },
    /** The lines themselves, oldest first. @param {number} from @param {number} to @param {string} [who] @returns {Line[]} */
    lines(from, to, who) {
      flush()
      return between(from, to).flatMap(linesOf).filter((l) => l.at >= from && l.at < to && (!who || l.who === who))
    },
    /**
     * Was this number taken by this asker in the last ninety days? Today and yesterday are the keeper's: it has the requests themselves; `lately` reads them here too.
     * @param {string} who @param {string} number @param {boolean} [lately]
     */
    has(who, number, lately = false) {
      const today = dayOf(now()), kept = dayOf(now() - DAY)
      for (const day of days()) {
        if (read.has(day) || (!lately && day >= kept)) continue
        let text = ''
        try { text = readFileSync(fileOf(day), 'utf8') } catch { continue }
        for (const m of text.matchAll(/"who":"([^"]+)"[^\n]*"number":"([^"]+)"/g)) known.add(`${m[1]} ${m[2]}`)
        if (day < today) read.add(day)
      }
      return known.has(`${who} ${number}`)
    },
    /** Lines older than ninety days go, once their day is folded. */
    sweep() {
      for (const day of days()) {
        if (Date.parse(`${day}T00:00:00Z`) > now() - LINES_LIVE) continue
        for (const _ of rowsOf(day)) break
        if (existsSync(sumsOf(day))) rmSync(fileOf(day), { force: true })
      }
    },
  }
}
