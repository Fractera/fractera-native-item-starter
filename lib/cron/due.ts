import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { zoneHere, zoneNow } from "../clock.mjs"
import moment from "./moment.cjs"

// РАСПИСАНИЕ ЭЛЕМЕНТА — ЧТЕНИЕ И «ПОРА ЛИ» (шаг 465). Час стоит в записи со своим поясом (`tz`, 1036-8), и когда она звонит, считает одно правило
// на весь узел (`moment.cjs`) — то же, по которому этот календарь читает ядро.
//
// 🔒 465-4 (владелец 2026-10-12: «автоматизация рабочего процесса не должна приводить к сборке проекта … Только строительный
// процесс должен приводить к сборке»). Два файла разной природы:
// - `OWN-SERVICE-PROPS/CRON.json` (git) — что элемент УМЕЕТ: каталог событий (код) и `seed` — пример расписания для нового элемента.
//   Меняется только строительным процессом.
// - `data/cron.json` (вне git) — РАСПИСАНИЕ человека: `schedules`, `repeatsPaused`. Рабочий процесс: агент правит этот файл, и всё —
//   ни кода, ни коммита, ни сборки; сервер читает его раз в минуту.
// ✗ Оплачено: расписание лежало в git, а текст напоминания нельзя было вписать — агент на «напомни про день рождения» написал код,
// коммит и попросил пересобрать элемент.

export type CronRepeat = "once" | "daily" | "weekdays" | "weekly" | "monthly" | "yearly"
export type CronEvent = { id: string; name: string; description: string }
// `saidAt` — когда человек это сказал (ISO): третье время прежнего календаря (Telegram Desk, шаг 148-1), его видно в календаре ядра.
export type CronSchedule = {
  id: string; event: string; name?: string; message?: string; saidAt?: string
  time: string; repeat: CronRepeat; start: string; until?: string; enabled: boolean
  /** 1036-8 (`moment.cjs`): the zone the hour was said in; `at` — the moment itself, when it was said as a distance; `of` — the place whose clock it goes by. */
  tz?: string; at?: string; of?: string
}
export type CronPlan = { repeatsPaused: boolean; events: CronEvent[]; schedules: CronSchedule[] }

/** What an entry says in its minute: its words, or its name when it was kept with a name alone. What was taken into the calendar is never silent there (core step 1036-5). */
export const wordsOf = (s: Pick<CronSchedule, "message" | "name">): string => s.message?.trim() || s.name?.trim() || ""
/** Встроенное событие: отправить человеку текст `message` записи. Новое напоминание = запись, а не код. */
export const TELEGRAM_MESSAGE = "telegram-message"
/** Встроенное событие (шаг узла 636): разбудить СВОЕГО агента с текстом `message` записи — `lib/cron/wake.ts`. */
export const AGENT_TASK = "agent-task"
/** Встроенное событие (шаг узла 636-8): слова записи — в главный чат узла дверью ядра, без модели — `lib/cron/notice.ts`. */
export const NODE_NOTICE = "node-notice"

// 636 (владелец узла 2026-11-03, «напомни мне через неделю про день рождения мамы»): `yearly` — день и месяц `start`.
const REPEATS = new Set(["once", "daily", "weekdays", "weekly", "monthly", "yearly"])

/** Папка элемента: собранный сервер делает chdir в свою сборку, поэтому сначала ELEMENT_DIR. */
export const elementDir = () => process.env.ELEMENT_DIR?.trim() || process.cwd()
export const scheduleFile = () => join(elementDir(), "data", "cron.json")

const readJson = (file: string): Record<string, unknown> | null => {
  try { return JSON.parse(readFileSync(file, "utf8")) } catch { return null }
}

/**
 * Нет расписания человека — создать его один раз из `seed` (первый старт элемента = «регистрация»). Зовётся при старте сервера.
 * 465-5 (владелец 2026-10-12: «Новому пользователю … одной автоматической задачей через 24 часа после регистрации»): запись засева
 * с `afterHours` становится разовой на «сейчас + N часов» — это сам момент (1036-8): часов на стене для него знать не нужно.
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

/** Выключено ли: своё `enabled:false` или «все повторяющиеся выключены» (разовые всё равно срабатывают). */
export const isOff = (plan: CronPlan, s: CronSchedule) => !s.enabled || (plan.repeatsPaused && s.repeat !== "once")

/** Расписания, которым пора в эту минуту. An hour rings by the zone it was said in; what repeats — by the clock of the person once they have told it, until then by the zone it was made in; an hour with no zone beside it was
 *  written by the node's machine and stays by it. */
export function dueAt(plan: CronPlan, minute: Date): CronSchedule[] {
  const { tz, from } = zoneHere(), clock = { zone: from === "person" ? tz : null, bare: process.env.TZ_GIVEN || tz }
  return plan.schedules.filter((s) => !isOff(plan, s) && moment.dueNow(moment.pin(s, clock), minute, tz))
}
