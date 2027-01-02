import { appendFileSync, mkdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { AGENT_TASK, NODE_NOTICE, TELEGRAM_MESSAGE, dueAt, elementDir, hm, readPlan, seedSchedule, ymd, type CronSchedule, wordsOf } from "./due"
import { sendToOwner } from "./telegram"
import { wakeOwnAgent } from "./wake"
import { noticeMainChat } from "./notice"
import { ownSiteUrl } from "../own-site"
import { setClock } from "../clock.mjs"
import { CLOCK } from "@/own/index.mjs"
import { ownClock } from "./own-clock.mjs"

// The element's only timer: once a minute the server runs the CRON.json events that are due. No new processes, no retries, no polling of others.
// A run missed while the computer is off is lost. Log: `data/cron-runs.jsonl`, one line per run; the core's calendar reads it.
// The person's schedule is `data/cron.json` (outside git). The event catalogue is `OWN-SERVICE-PROPS/CRON.json` (in git).
// A new skill is a build: `lib/cron/events/<id>.ts`, a line in EVENTS, an entry in `events` of the catalogue. A new text reminder needs no code.
// 🔒 `agent-task` wakes only this element's own agent. `node-notice` posts the entry's words to the main chat through the core, with no model.

type Result = { ok: boolean; detail?: string }
const EVENTS: Record<string, (s: CronSchedule) => Promise<Result>> = {
  // `{address}` in the text is replaced with the main address of the element.
  [TELEGRAM_MESSAGE]: async (s) => (wordsOf(s)
    ? sendToOwner(wordsOf(s).replaceAll("{address}", ownSiteUrl() ?? `http://localhost:${process.env.PORT ?? ""}`))
    : { ok: false, detail: "no message text" }),
  [AGENT_TASK]: wakeOwnAgent,
  [NODE_NOTICE]: noticeMainChat,
}

const MINUTE = 60_000
const CATCH_UP = 5 // minutes the timer may oversleep under load; runs missed while the computer was off are not made up

const logFile = () => join(elementDir(), "data", "cron-runs.jsonl")

// The passport field `automation.cron`: with `false` no schedule entry runs, and the entries are kept.
// A missing field or an unreadable passport means on. It is read every minute, so a switch works with no build and no restart.
function automationOn(): boolean {
  try {
    const p = JSON.parse(readFileSync(join(elementDir(), "OWN-SERVICE-PROPS", "OWN-SERVICE-PROPS.json"), "utf8")) as { automation?: { cron?: unknown } }
    return p.automation?.cron !== false
  } catch {
    return true
  }
}
let lastOn: boolean | null = null
const ownMinute = ownClock(CLOCK)

function ranSlots(): Set<string> {
  try {
    return new Set(readFileSync(logFile(), "utf8").split(/\r?\n/).slice(-500).flatMap((l) => {
      try { const r = JSON.parse(l) as { schedule: string; slot: string }; return [`${r.schedule}@${r.slot}`] } catch { return [] }
    }))
  } catch {
    return new Set()
  }
}

function log(rec: Record<string, unknown>) {
  try {
    mkdirSync(join(elementDir(), "data"), { recursive: true })
    appendFileSync(logFile(), JSON.stringify(rec) + "\n")
  } catch (e) {
    console.warn(`[cron] log not written: ${(e as Error).message}`)
  }
}

async function checkMinute(minute: Date) {
  const on = automationOn()
  if (on !== lastOn) {
    if (lastOn !== null || !on) console.log(`[cron] automation ${on ? "on" : "off"} (passport, automation.cron)`)
    lastOn = on
  }
  if (!on) return
  setClock() // a clock told or changed while the server runs is heard by the next minute
  void ownMinute(minute) // own/clock.mjs: it goes on by itself, the schedule does not wait for it
  const plan = readPlan()
  if (!plan) return
  const ran = ranSlots()
  for (const s of dueAt(plan, minute)) {
    const slot = `${ymd(minute)}T${hm(minute)}`
    if (ran.has(`${s.id}@${slot}`)) continue // the server restarted within the same minute: no second run
    const handler = EVENTS[s.event]
    let r: Result
    try {
      r = handler ? await handler(s) : { ok: false, detail: `no handler for event ${s.event}` }
    } catch (e) {
      r = { ok: false, detail: (e as Error).message }
    }
    log({ slot, at: new Date().toISOString(), schedule: s.id, event: s.event, ok: r.ok, detail: r.detail })
    console.log(`[cron] ${slot} ${s.id} → ${r.ok ? "ok" : "error"}${r.detail ? ` (${r.detail})` : ""}`)
  }
}

let started = false

export function startCron() {
  if (started) return
  started = true
  try { seedSchedule() } catch (e) { console.warn(`[cron] example schedule not created: ${(e as Error).message}`) }
  const floor = (t: number) => t - (t % MINUTE)
  let last = floor(Date.now()) - MINUTE // the current minute is checked on the first tick
  const tick = async () => {
    const now = floor(Date.now())
    const from = Math.max(last + MINUTE, now - (CATCH_UP - 1) * MINUTE)
    last = now
    for (let t = from; t <= now; t += MINUTE) await checkMinute(new Date(t))
  }
  const first = setTimeout(() => {
    void tick()
    setInterval(() => void tick(), MINUTE).unref()
  }, MINUTE - (Date.now() % MINUTE) + 1_000)
  first.unref()
  void tick()
  console.log("[cron] schedule data/cron.json: checked once a minute")
}
