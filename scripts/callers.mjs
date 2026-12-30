#!/usr/bin/env node
// WHO ASKED THIS ELEMENT, HOW IT ENDED AND WHAT IT COST, in words: the same numbers the architect sees in the Pult.
//   npm run callers                                                  the last 24 hours, everybody
//   npm run callers -- <app> --from 2026-12-01 --tz Europe/Madrid    one app, from the beginning of that day up to now
//   npm run callers -- --from <day or moment> --to <day or moment> --tz <zone>
// 🔒 A day belongs to a person, never to the machine: a day without --tz is refused. A moment with its offset needs no zone.
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { env } from './core-door.mjs'

const clock = createRequire(import.meta.url)('../lib/cron/moment.cjs')
const money = (t) => `${t.micros ? `$${Number((t.micros / 1e6).toPrecision(3))}` : t.unpriced ? '' : 'free'}${t.unpriced ? `${t.micros ? ' and ' : ''}${t.unpriced} without a price` : ''}`
const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

/** The two moments of a question. @param {{ from?: string, to?: string, tz?: string }} said @param {number} now @returns {{ from: number, to: number }} */
export function periodOf({ from, to, tz }, now) {
  const moment = (s, end) => {
    if (clock.isDay(s)) {
      if (!tz) throw new Error(`whose day is ${s}? The machine's day is not the person's: add --tz Europe/Madrid`)
      return clock.momentAt(end ? clock.dayOn(s, 1) : s, '00:00', tz)
    }
    if (!/T.*(Z|[+-]\d{2}:\d{2})$/.test(s) || !Number.isFinite(Date.parse(s))) throw new Error(`“${s}” is neither a day (2026-12-30) nor a moment with its offset (2026-12-30T14:30:00+10:00)`)
    return Date.parse(s)
  }
  if (tz) try { clock.wallAt(0, tz) } catch { throw new Error(`“${tz}” is no time zone: a name as Europe/Madrid`) }
  const last = to ? moment(to, true) : now, first = from ? moment(from, false) : last - 86_400_000
  if (first >= last) throw new Error('--from must be earlier than --to')
  return { from: first, to: last }
}

/** Nobody said whose clock it is: the hours are told by the clock of nobody, and the words say so. */
const NOBODYS = { tz: 'UTC', said: 'UTC, for no --tz was named' }

/** The totals in words. @param {any} t the answer of the door @param {string | undefined} tz @returns {string[]} */
export function words(t, tz) {
  const zone = tz ? { tz, said: tz } : NOBODYS, when = (iso) => { const w = clock.wallAt(Date.parse(iso), zone.tz); return `${w.start} ${w.time}` }
  const line = (name, x) => `${name}: ${many(x.requests, 'request')}${x.refused ? `, ${x.refused} refused` : ''}, ${money(x)}`
  const callers = t.callers ?? (t.total.requests ? [{ who: t.who, ...t.total, groups: t.groups }] : [])
  return [
    `From ${when(t.from)} to ${when(t.to)}, ${zone.said}`,
    line('In all', t.total) + (t.working ? `; ${t.working} at work now` : ''),
    ...callers.flatMap((c) => ['', `${line(c.who, c)}${c.last ? `, the last one at ${when(c.last)}` : ''}`, ...(c.groups ?? []).map((g) => `  ${line(g.group, g)}; ${g.tools.map((x) => `${x.tool} ${x.requests}`).join(', ')}`)]),
    ...(t.refusals?.length ? ['', 'Refused:', ...t.refusals.map((r) => `  ${r.code}, ${many(r.count, 'time')}: ${r.who}, ${r.group}. The care of: ${r.whose}`)] : []),
    ...(t.hands?.length ? ['', 'Waits for somebody right now:', ...t.hands.map((h) => `  ${h.who}, ${h.group}: ${h.code} since ${when(h.since)}. The care of: ${h.whose}`)] : []),
  ]
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2), flag = (name) => { const i = args.indexOf(`--${name}`); return i < 0 ? undefined : args[i + 1] }
  const who = args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--')), key = env.SETTINGS_SECRET?.trim(), port = env.PORT?.trim()
  const fail = (why) => { console.error(`===CALLERS_FAILED=== ${why}`); process.exit(1) }
  if (!key || !port) fail('this folder has no .env.local of a node: the element is not installed here')
  try {
    const tz = flag('tz'), { from, to } = periodOf({ from: flag('from'), to: flag('to'), tz }, Date.now())
    const r = await fetch(`http://127.0.0.1:${port}/api/callers${who ? `/${encodeURIComponent(who)}` : ''}?from=${from}&to=${to}`, { headers: { 'X-Node-Key': key }, signal: AbortSignal.timeout(20_000) }).catch(() => null)
    if (!r) fail(`the server of this element does not answer at port ${port}: it is off or still starting (skill element-power)`)
    const body = await r?.json()
    if (!body?.ok) fail(`${body?.refusal?.code}: ${body?.refusal?.why}`)
    console.log(words(body, tz).join('\n'))
  } catch (e) { fail(/** @type {any} */ (e).message) }
}
