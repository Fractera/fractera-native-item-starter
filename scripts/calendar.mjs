// THIS ELEMENT'S CALENDAR — every change of `data/cron.json` goes through here (core step 699).
//   npm run calendar -- list                                                     by the clock of the person as it is today
//   npm run calendar -- add --event <id> --name "<name>" [--message "<words>"] --time HH:MM --repeat once|daily|weekdays|weekly|monthly|yearly
//                          --start YYYY-MM-DD [--until YYYY-MM-DD] [--id <id>]
//   npm run calendar -- add --event <id> --name "<name>" --in 2h|90m|1h30m       «in two hours»: the moment itself, up to three days on
//   npm run calendar -- add … --time HH:MM … --tz Europe/London [--of "<the place>"]     an hour by another clock: «at 10:00 in London»
//   npm run calendar -- pause <id> · resume <id> · cancel <id> · repeats off|on
//
// Why a command and not a hand edit (the owner of the node, 2026-11-08, after an entry «Сделать зарядку» was written by hand with
// `saidAt` at midnight and the core's canvas called its 07:30 of that day «missed» before the entry even existed): the pen is code —
// `saidAt` is the moment of the change, stamped here; the event must be one of this element's catalog (`OWN-SERVICE-PROPS/CRON.json`);
// the times and repeats are checked; the file is written whole through a temporary file, every other entry and key kept. The model names
// what and when; it never edits `data/cron.json` by hand. The server reads the file every minute — a change is live within a minute.
// 🔒 Whose hour it is (core step 1036-8): an entry keeps the hour as it was said and the zone it was said in (`tz`), and `lib/cron/moment.cjs` counts the moment. The node's machine may stand nine hours away from the
// person, so its hour is never taken for theirs: nobody has told the clock → the hour is refused, and the refusal says what to do.
import '../lib/clock-here.mjs'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { zoneHere } from '../lib/clock.mjs'
import moment from '../lib/cron/moment.cjs'

const FILE = join(process.cwd(), 'data', 'cron.json')
const CATALOG = join(process.cwd(), 'OWN-SERVICE-PROPS', 'CRON.json')
const REPEATS = ['once', 'daily', 'weekdays', 'weekly', 'monthly', 'yearly']
const [cmd, ...rest] = process.argv.slice(2)
const flag = (name) => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] ?? '' : null }
const fail = (msg) => { console.log(`===CALENDAR_FAIL=== ${msg}`); process.exit(1) }
const readJson = (f, fb) => { try { return JSON.parse(readFileSync(f, 'utf8')) } catch { return fb } }

const plan = readJson(FILE, null) ?? { repeatsPaused: false, schedules: [] }
if (!Array.isArray(plan.schedules)) plan.schedules = []
const save = () => {
  mkdirSync(join(process.cwd(), 'data'), { recursive: true })
  writeFileSync(FILE + '.tmp', JSON.stringify(plan, null, 2) + '\n')
  renameSync(FILE + '.tmp', FILE)
}
/** The clock this element goes by, and whether its person told it; how its calendar is read — as its server does (`lib/cron/due.ts`). */
const { tz: wall, from } = zoneHere(), told = from === 'person', clock = { zone: told ? wall : null, bare: process.env.TZ_GIVEN || wall }
/** An entry on the wall of today, with the hour that was said by another clock beside it. */
const line = (s) => {
  const e = moment.onWall(s.repeat !== 'once' && !s.of && s.tz ? s : moment.pin(s, clock), wall)
  const by = e.said ? ` (${s.of ?? s.tz ?? clock.bare}: ${e.said.start} ${e.said.time})` : !told && s.tz && s.tz !== wall ? ` (${s.tz})` : ''
  return `${s.id} · ${e.start} ${e.time}${by} · ${s.repeat}${s.until ? ` until ${s.until}` : ''}${s.enabled === false ? ' · paused' : ''} · ${s.event} · «${s.name ?? ''}»${s.saidAt ? ` · said ${s.saidAt}` : ''}`
}

if (cmd === 'list' || !cmd) {
  console.log(plan.schedules.length ? plan.schedules.map(line).join('\n') : 'no entries')
  if (plan.repeatsPaused) console.log('all repeating entries are paused (repeatsPaused)')
  process.exit(0)
}

/** «2h», «90m», «1h30m» from now: the moment itself, and its wall beside it. */
function distance(raw, now) {
  const m = raw.trim().match(/^(?:(\d{1,2})h)?\s*(?:(\d{1,4})m)?$/i), ms = m?.[0] ? (Number(m[1] ?? 0) * 60 + Number(m[2] ?? 0)) * moment.MINUTE : 0
  if (ms < moment.MINUTE || ms > 72 * 60 * moment.MINUTE) fail('--in 2h · 90m · 1h30m — from a minute to 72 hours; a farther day is named: --start with --time')
  if (flag('--time') !== null || flag('--start') !== null || ![null, 'once'].includes(flag('--repeat'))) fail('--in is the whole of it: --time, --start and --repeat name an hour')
  const at = now + ms - ((now + ms) % moment.MINUTE)
  return { at: new Date(at).toISOString(), ...moment.wallAt(at, wall), tz: wall, repeat: 'once' }
}
/** An hour and the clock it goes by: of the person, or of a place. */
function hour() {
  const time = String(flag('--time') ?? ''), repeat = String(flag('--repeat') ?? ''), start = String(flag('--start') ?? ''), named = flag('--tz'), of = flag('--of')?.replace(/\s+/g, ' ').trim().slice(0, 80)
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) fail('--time HH:MM, 24 hours — or --in 2h, a distance from now')
  if (!REPEATS.includes(repeat)) fail(`--repeat: ${REPEATS.join(' · ')}`)
  if (!moment.isDay(start)) fail('--start YYYY-MM-DD (count «tomorrow», «in a week» from today on the clock of the person)')
  if (of && !named) fail(`--of «${of}» takes its zone too: --tz Europe/London`)
  if (named !== null) try { moment.wallAt(0, named || 'none') } catch { fail(`--tz «${named.slice(0, 40)}» is no zone — a name as Europe/London`) }
  if (!named && !told) fail('nobody has told this element whose clock it is, and the hour of the node\'s machine is not theirs: ask them which city they live in and name its zone — --tz Asia/Vladivostok; «in two hours» needs no clock — --in 2h')
  const place = of || (named && told && moment.clash(named, wall) ? named.split('/').at(-1).replaceAll('_', ' ') : '') // another clock than theirs is a place's: what repeats there does not follow the person
  return { time, repeat, start, tz: named || wall, ...(place ? { of: place } : {}) }
}

if (cmd === 'add') {
  const events = (readJson(CATALOG, {})?.events ?? []).map((e) => e.id)
  const event = String(flag('--event') ?? '').trim()
  if (!events.includes(event)) fail(`--event: one of this element's catalog — ${events.join(', ') || 'none (OWN-SERVICE-PROPS/CRON.json)'}`)
  const name = String(flag('--name') ?? '').replace(/\s+/g, ' ').trim()
  if (!name) fail('--name "<what it is, in the element\'s default language>"')
  const now = Date.now(), when = flag('--in') === null ? hour() : distance(flag('--in'), now)
  const until = flag('--until')
  if (until !== null && (!moment.isDay(until) || until < when.start)) fail('--until YYYY-MM-DD, not before --start')
  if (when.repeat === 'once' && moment.momentOf(when, wall) <= now) fail(`${when.start} ${when.time} has already passed by the clock of ${when.of ?? when.tz}`)
  const RU = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' }
  const slug = [...name.toLowerCase()].map((c) => RU[c] ?? c).join('').normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'entry'
  let id = String(flag('--id') ?? '').trim() || `${slug}-${when.start.replace(/-/g, '')}-${when.time.replace(':', '')}`
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(id)) fail('--id: lower-case letters, digits and «-»')
  for (let i = 2; plan.schedules.some((s) => s.id === id); i++) id = `${id.replace(/-\d+$/, '')}-${i}`
  const message = flag('--message')
  const entry = { id, event, name, ...(message ? { message: message.trim() } : {}), saidAt: new Date(now).toISOString(), ...when, ...(until ? { until } : {}), enabled: true }
  plan.schedules.push(entry)
  save()
  console.log(`===CALENDAR_OK=== added ${line(entry)}`)
  process.exit(0)
}

if (['pause', 'resume', 'cancel'].includes(cmd)) {
  const id = rest[0]
  const s = plan.schedules.find((x) => x.id === id)
  if (!s) fail(`no entry «${id ?? ''}» — npm run calendar -- list`)
  if (cmd === 'cancel') plan.schedules = plan.schedules.filter((x) => x.id !== id)
  else s.enabled = cmd === 'resume'
  save()
  console.log(`===CALENDAR_OK=== ${cmd}d ${id}`)
  process.exit(0)
}

if (cmd === 'repeats') {
  const v = rest[0]
  if (!['on', 'off'].includes(v)) fail('repeats on|off')
  plan.repeatsPaused = v === 'off'
  save()
  console.log(`===CALENDAR_OK=== repeating entries ${v === 'off' ? 'paused' : 'on'}`)
  process.exit(0)
}

fail('list · add … · pause <id> · resume <id> · cancel <id> · repeats on|off')
