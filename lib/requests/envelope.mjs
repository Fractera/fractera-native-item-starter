// THE ONE ENVELOPE: every request to every native element comes in it and every answer leaves in it.
//   asked     { input, order?, number?, at?, tz?, wait? }
//   answered  { ok: true, number, state: 'done', answer, files?, engine, model, cost: { micros, payer }, ms, version }
//   refused   { ok: false, number, state?, refusal: { code, whose, why, todo, retryAfter?, window? }, ms, version }
//   not yet   { ok: true, number, state: 'queued' | 'working' | 'waiting', look, ready?, soFar?, items? }   (HTTP 202)
// `order` names the asker's piece of work that the request belongs to. `number` makes a repeat free of a second payment.
// `at` and `tz` are the moment and the time zone of the asker's person: a native element has no “today” of its own.
import { createHash, randomBytes } from 'node:crypto'
import { REFUSALS } from './refusals.mjs'

export const FIELDS = {
  input: 'what the tool needs, by its sheet',
  order: 'the matter of yours that this request belongs to: the totals are gathered by it',
  number: 'your own number of this request: sent again under it, the work is neither done nor paid a second time',
  at: 'the moment your person speaks of, with its offset: 2026-12-30T14:30:00+10:00',
  tz: 'the time zone of your person: Asia/Vladivostok',
  wait: 'how many seconds you stay at the door for the answer; 0 — give me the number and I will look later',
}
/** A longer stay is cut by the asker's own client. */
export const WAIT_MAX = 100
export const INPUT_MAX = 64_000
const NUMBER = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/
const ORDER = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,79}$/
const MOMENT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/

const zoneOk = (tz) => { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true } catch { return false } }
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v)
/** One input, whatever the order of its fields. @param {string} tool @param {any} input */
export const hashOf = (tool, input) => createHash('sha256').update(JSON.stringify([tool, sorted(input)])).digest('hex')
/** A number for whoever sent none. */
export const newNumber = (now = Date.now()) => `r-${now.toString(36)}-${randomBytes(4).toString('hex')}`
export const numberOk = (n) => typeof n === 'string' && NUMBER.test(n)

/** @typedef {{ input: any, order: string | null, number: string | null, at: string | null, tz: string | null, wait: number | null }} Ask */
/** The envelope read: the request, or everything that is wrong with it. @param {any} body @returns {{ ask: Ask, wrong: string[] }} */
export function readAsk(body) {
  const b = body && typeof body === 'object' && !Array.isArray(body) ? body : null, wrong = []
  const ask = { input: b?.input ?? {}, order: b?.order ?? null, number: b?.number ?? null, at: b?.at ?? null, tz: b?.tz ?? null, wait: b?.wait ?? null }
  if (!b) return { ask, wrong: ['a JSON object is needed: { "input": { … } }'] }
  const strange = Object.keys(b).filter((k) => !Object.hasOwn(FIELDS, k))
  if (strange.length) wrong.push(`${strange.join(', ')}: not a field of the envelope; what the tool needs goes inside “input”`)
  if (ask.order !== null && !(typeof ask.order === 'string' && ORDER.test(ask.order))) wrong.push('order: 1–80 latin letters, digits and . _ : / -')
  if (ask.number !== null && !numberOk(ask.number)) wrong.push('number: 1–80 latin letters, digits and . _ -')
  if (ask.at !== null && !(typeof ask.at === 'string' && MOMENT.test(ask.at) && Number.isFinite(Date.parse(ask.at)))) wrong.push('at: a moment with its offset, 2026-12-30T14:30:00+10:00')
  if (ask.tz !== null && !(typeof ask.tz === 'string' && zoneOk(ask.tz))) wrong.push('tz: a time zone by its name, Asia/Vladivostok')
  if (ask.wait !== null && !(typeof ask.wait === 'number' && ask.wait >= 0 && ask.wait <= WAIT_MAX)) wrong.push(`wait: seconds, from 0 to ${WAIT_MAX}`)
  return { ask, wrong }
}

/** A record of the keeper in the words of the envelope. @param {any} r @param {string} base the address of the asker's branch @returns {{ status: number, body: any }} */
export function viewOf(r, base) {
  const look = `${base}/jobs/${encodeURIComponent(r.number)}`
  const head = { number: r.number, state: r.state }
  const items = r.items?.length ? { items: r.items } : {}
  const tail = r.end ? { ...(r.end.engine ? { engine: r.end.engine, model: r.end.model ?? null } : {}), cost: { micros: r.end.micros ?? null, payer: r.end.payer ?? 'nobody' }, ms: r.end.ms, version: r.version } : {}
  if (!r.end) return { status: 202, body: { ok: true, ...head, look, ...(r.ready ? { ready: new Date(r.ready).toISOString() } : {}), ...(r.soFar === undefined ? {} : { soFar: r.soFar }), ...items } }
  if (!r.end.ok) return { status: REFUSALS[r.end.refusal.code]?.status ?? 500, body: { ok: false, ...head, refusal: r.end.refusal, ...tail } }
  const files = r.files?.length ? { files: r.files.map((f) => ({ ...f, url: `${look}/${encodeURIComponent(f.name)}` })) } : {}
  return { status: 200, body: { ok: true, ...head, answer: r.end.answer ?? null, ...files, ...items, ...tail } }
}
