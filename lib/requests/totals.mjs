// THE TOTALS: what came, what left and what it cost, in one form for every native.
// The core draws them in the Pult and gives an element its own share; a native has no screen of its own.
// Only moments come here, as `from` and `to`: whoever looks counts “today” and “this week” in their own time zone.
import { REFUSALS } from './refusals.mjs'

/** @typedef {import('./journal.mjs').Row} Row */
/** @typedef {import('./journal.mjs').Line} Line */

const iso = (ms) => (ms ? new Date(ms).toISOString() : null)
const empty = () => ({ requests: 0, answered: 0, refused: 0, micros: 0, unpriced: 0, ms: 0, last: 0 })
function add(t, r) {
  t.requests += r.n
  if (r.end === 'ok') t.answered += r.n
  else t.refused += r.n
  t.micros += r.micros
  t.unpriced += r.unpriced
  t.ms += r.ms
  t.last = Math.max(t.last, r.last)
}
/** `ms` is the average time of one request, `unpriced` stands only where an engine did not say its price. */
const said = ({ ms, unpriced, last, ...t }) => ({ ...t, ...(unpriced ? { unpriced } : {}), ms: t.requests ? Math.round(ms / t.requests) : 0, last: iso(last) })
const at = (map, key, make) => { let v = map.get(key); if (!v) map.set(key, (v = make())); return v }
const dearest = (a, b) => b.micros - a.micros || b.requests - a.requests

/** One asker, or all of them, group by group and tool by tool. @param {Iterable<Row>} rows */
export function byCaller(rows) {
  const callers = new Map()
  for (const r of rows) {
    const c = at(callers, r.who, () => ({ t: empty(), payers: {}, groups: new Map() })), g = at(c.groups, r.group, () => ({ t: empty(), tools: new Map() }))
    add(c.t, r)
    add(g.t, r)
    add(at(g.tools, r.tool, empty), r)
    if (r.micros) c.payers[r.payer] = (c.payers[r.payer] ?? 0) + r.micros
  }
  return [...callers].map(([who, c]) => ({
    who,
    ...said(c.t),
    payers: c.payers,
    groups: [...c.groups].map(([group, g]) => ({ group, ...said(g.t), tools: [...g.tools].map(([tool, t]) => ({ tool, ...said(t) })).sort(dearest) })).sort(dearest),
  })).sort(dearest)
}

/** The refusals of the time asked for, the most frequent first. @param {Iterable<Row>} rows */
export function refusalsOf(rows) {
  const out = new Map()
  for (const r of rows) {
    if (r.end === 'ok') continue
    const it = at(out, `${r.end} ${r.who} ${r.group}`, () => ({ code: r.end, whose: REFUSALS[r.end]?.whose ?? 'native', who: r.who, group: r.group, count: 0, last: 0 }))
    it.count += r.n
    it.last = Math.max(it.last, r.last)
  }
  return [...out.values()].sort((a, b) => b.count - a.count).map((r) => ({ ...r, last: iso(r.last) }))
}

/**
 * What needs a hand now: refusals that only a person can end and that have not ended yet. An answer from the same engine closes them.
 * @param {Line[]} lines oldest first
 */
export function handsOf(lines) {
  const open = new Map()
  for (const l of lines) {
    const key = `${l.who} ${l.group} ${l.engine ?? ''}`, had = open.get(key)
    if (l.end === 'ok') { open.delete(key); continue }
    if (!REFUSALS[l.end]?.hand) continue
    if (had?.code === l.end) { had.count += l.n ?? 1; had.last = l.at }
    else open.set(key, { code: l.end, whose: payerCares(l), who: l.who, group: l.group, engine: l.engine ?? null, count: l.n ?? 1, since: l.at, last: l.at })
  }
  return [...open.values()].sort((a, b) => b.last - a.last).map((h) => ({ ...h, since: iso(h.since), last: iso(h.last) }))
}
/** An empty account is the care of whoever pays from it. */
const payerCares = (l) => (['no_money', 'key_refused', 'no_key'].includes(l.end) && l.payer === 'owner' ? 'architect' : REFUSALS[l.end].whose)

/** One asker's requests gathered by `order`, the asker's own matter: the id leads to that matter, where the text is kept. @param {Line[]} lines */
export function byOrder(lines) {
  const out = new Map()
  for (const l of lines) {
    if (!l.order) continue
    const o = at(out, l.order, () => ({ t: empty(), groups: new Set() }))
    add(o.t, { n: l.n ?? 1, end: l.end, micros: l.micros ?? 0, unpriced: l.micros === null ? 1 : 0, ms: l.ms, last: l.at })
    o.groups.add(l.group)
  }
  return [...out].map(([order, o]) => ({ order, ...said(o.t), groups: [...o.groups].sort() })).sort((a, b) => (a.last < b.last ? 1 : -1))
}

/** Everything together, in the form of GET /api/callers. @param {{ rows: Row[], hands: any[], working: number, from: number, to: number }} o */
export function totalOf({ rows, hands, working, from, to }) {
  const t = empty()
  for (const r of rows) add(t, r)
  return { from: iso(from), to: iso(to), total: said(t), working, callers: byCaller(rows), refusals: refusalsOf(rows), hands }
}
