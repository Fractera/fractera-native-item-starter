// The element runs by its person's clock, not the machine's: `getHours()`, `new Date(y, ...)` and `ymd()` count in the process zone.
// `setClock()` takes the person's zone (`zone.json` of the element's channel, written while running), else the node's TZ, else the machine's.
// It returns { tz, from }. TZ is set even if given: Windows reads no TZ at start.
// `TZ_GIVEN` keeps the zone the process started with, for older cron entries that were counted by it.
// Call it first: in `instrumentation.ts`, or by `lib/clock-here.mjs` as a script's first import. The minute clock calls it every minute.
// `zoneNow()` names the zone in use. A day cut from UTC (`toISOString().slice(0, 10)`) stays wrong: `check:two-places` refuses it.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { envFile, parseEnv } from './live-env.mjs'

/**
 * The zone as it was named, or null when nobody knows it.
 * The name is not taken from `Intl`: it would answer India with «Asia/Calcutta», a name newer systems keep no file for.
 */
const known = (tz) => { try { const name = String(tz ?? '').trim(); return name && new Intl.DateTimeFormat('en', { timeZone: name }) ? name : null } catch { return null } }
/** The zone the process counts by when nobody named one: the machine's. */
const machines = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
/** The element's data folder: of the process, else what its own `.env.local` says (a script started by hand). */
export function dataDirOf(env = process.env) {
  if (env.SERVICE_DATA_DIR?.trim()) return env.SERVICE_DATA_DIR.trim()
  try { return parseEnv(readFileSync(envFile(), 'utf8')).get('SERVICE_DATA_DIR')?.trim() || null } catch { return null }
}

/**
 * What this process counted by before a person's clock was put over it. If that person's file disappears while the process runs
 * (another bot, another person), the process returns to this zone and does not keep the previous person's hour.
 */
let began = null

export function zoneHere(env = process.env) {
  const dir = dataDirOf(env)
  let own = null
  try { own = dir ? known(JSON.parse(readFileSync(join(dir, 'channel', 'telegram', 'zone.json'), 'utf8')).tz) : null } catch { /* nobody said it yet */ }
  if (own) return { tz: own, from: 'person' }
  const first = env === process.env ? began : null, given = known(first ? first.tz : env.TZ)
  return given ? { tz: given, from: 'node' } : { tz: first?.machines ?? machines(), from: 'machine' }
}

let named = [null, '']
export function zoneNow() {
  const raw = process.env.TZ ?? ''
  if (named[0] !== raw) named = [raw, known(raw) ?? machines()]
  return named[1]
}

export function setClock(env = process.env) {
  if (!began || process.env.TZ_GIVEN === undefined) began = { tz: known(process.env.TZ), machines: machines() }
  process.env.TZ_GIVEN ??= known(process.env.TZ) ?? machines()
  const zone = zoneHere(env)
  if (zone.from !== 'machine' || process.env.TZ) process.env.TZ = zone.tz
  return zone
}

/** The day and the hour on the person's wall: «2026-12-28», «2026-12-28 23:30». */
const pad = (n) => String(n).padStart(2, '0')
export const dayOf = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const wallOf = (d = new Date()) => `${dayOf(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`
