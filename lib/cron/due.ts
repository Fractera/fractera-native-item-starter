import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { zoneHere, zoneNow } from "../clock.mjs"
import moment from "./moment.cjs"

// The element's schedule: reading it and "is it time". An entry keeps its zone (`tz`), and `moment.cjs` counts the moment, as in the core.
// 🔒 A person's work with the schedule never leads to a build. Only construction work does.
// `OWN-SERVICE-PROPS/CRON.json` (git): what the element can do, the event catalogue and `seed`, the example schedule of a new element.
// `data/cron.json` (outside git): the person's `schedules` and `repeatsPaused`. The agent edits only this file, the server reads it every minute.
// ✗ With the schedule in git, an agent asked for a birthday reminder wrote code, made a commit and asked for a rebuild of the element.

export type CronRepeat = "once" | "daily" | "weekdays" | "weekly" | "monthly" | "yearly"
export type CronEvent = { id: string; name: string; description: string }
// `saidAt`: when the person said it (ISO). It is seen in the core's calendar.
export type CronSchedule = {
  id: string; event: string; name?: string; message?: string; saidAt?: string
  time: string; repeat: CronRepeat; start: string; until?: string; enabled: boolean
  /** For `moment.cjs`. `tz`: the zone the hour was said in. `at`: the moment itself, if said as a distance. `of`: the place whose clock it goes by. */
  tz?: string; at?: string; of?: string
}
export type CronPlan = { repeatsPaused: boolean; events: CronEvent[]; schedules: CronSchedule[] }

/** What an entry says in its minute: its words, or its name when it was kept with a name alone. What is in the calendar is never silent. */
export const wordsOf = (s: Pick<CronSchedule, "message" | "name">): string => s.message?.trim() || s.name?.trim() || ""
/** Built-in event: send the person the `message` text of the entry. A new reminder is an entry, not code. */
export const TELEGRAM_MESSAGE = "telegram-message"
/** Built-in event: wake the element's own agent with the `message` text of the entry, see `lib/cron/wake.ts`. */
export const AGENT_TASK = "agent-task"
/** Built-in event: the entry's words go to the node's main chat by the core's door, no model, `lib/cron/notice.ts`. */
export const NODE_NOTICE = "node-notice"

// `yearly` means the day and month of `start`.
const REPEATS = new Set(["once", "daily", "weekdays", "weekly", "monthly", "yearly"])

/** The element's folder: the built server does chdir into its build, so ELEMENT_DIR comes first. */
export const elementDir = () => process.env.ELEMENT_DIR?.trim() || process.cwd()
export const scheduleFile = () => join(elementDir(), "data", "cron.json")

const readJson = (file: string): Record<string, unknown> | null => {
  try { return JSON.parse(readFileSync(file, "utf8")) } catch { return null }
}

/**
 * If the person has no schedule, create it once from `seed` (the first start of the element is its "registration"). Called at server start.
 * A seed entry with `afterHours` becomes a one-time entry at "now + N hours": that is the moment itself, so it needs no wall clock.
 */
export function seedSchedule(now = new Date()): boolean {
  if (existsSync(scheduleFile())) return false
  const catalog = readJson(join(elementDir(), "OWN-SERVICE-PROPS", "CRON.json"))
  const seed = catalog?.seed as { repeatsPaused?: boolean; schedules?: (Partial<CronSchedule> & { afterHours?: number })[] } | undefined
  if (!seed) return false
  const schedules = (seed.schedules ?? []).map(({ afterHours, ...s }) => {
    if (typeof afterHours !== "number") return s
    const at = now.getTime() + afterHours * 3_600_000, tz = zoneNow()
    return { ...s, repeat: "once", at: new Date(at).toISOString(), ...moment.wallAt(at, tz), tz }
  })
  mkdirSync(join(elementDir(), "data"), { recursive: true })
  writeFileSync(scheduleFile(), JSON.stringify({ repeatsPaused: seed.repeatsPaused === true, schedules }, null, 2) + "\n")
  return true
}

export function readPlan(): CronPlan | null {
  const catalog = readJson(join(elementDir(), "OWN-SERVICE-PROPS", "CRON.json"))
  const own = readJson(scheduleFile())
  if (!catalog && !own) return null
  const schedules = ((Array.isArray(own?.schedules) ? own.schedules : []) as CronSchedule[])
    .filter((s) => s && typeof s.id === "string" && /^\d{2}:\d{2}$/.test(s.time) && REPEATS.has(s.repeat) && /^\d{4}-\d{2}-\d{2}$/.test(s.start))
  const events = (Array.isArray(catalog?.events) ? catalog.events : []) as CronEvent[]
  return { repeatsPaused: own?.repeatsPaused === true, events, schedules }
}

const pad = (n: number) => String(n).padStart(2, "0")
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const hm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`

/** Is it off: its own `enabled:false`, or all repeats are paused (one-time entries still fire). */
export const isOff = (plan: CronPlan, s: CronSchedule) => !s.enabled || (plan.repeatsPaused && s.repeat !== "once")

/**
 * The schedules that are due in this minute. An hour rings by the zone it was said in. What repeats goes by the person's clock once they have
 * told it,
 * and until then by the zone it was made in. An hour with no zone beside it was written by the node's machine and stays by it.
 */
export function dueAt(plan: CronPlan, minute: Date): CronSchedule[] {
  const { tz, from } = zoneHere(), clock = { zone: from === "person" ? tz : null, bare: process.env.TZ_GIVEN || tz }
  return plan.schedules.filter((s) => !isOff(plan, s) && moment.dueNow(moment.pin(s, clock), minute, tz))
}
