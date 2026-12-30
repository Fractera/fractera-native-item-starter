import { readFileSync } from "node:fs"
import { join } from "node:path"
import { coreUrl } from "../a2a/log"
import { ownId } from "../own-id"
import { elementDir, type CronSchedule, wordsOf } from "./due"

// The alarm clock wakes the element's own agent through the core's door `/api/agents/wake` with the node's key.
// 🔒 The clock's code talks only to its own agent: `service` = `from` = this element's id. The core refuses an alarm for another agent.
// `reason: "alarm"` asks the person nothing. The agent itself passes words for the person on: `npm run tell-core -- --alarm "…"`.
// The text starts with "Working process:", because an alarm is work (only data changes). Each element has one session.

export function elementId(): string | null {
  try {
    const p = JSON.parse(readFileSync(join(elementDir(), "OWN-SERVICE-PROPS", "OWN-SERVICE-PROPS.json"), "utf8")) as { id?: unknown }
    if (typeof p.id === "string" && p.id.trim()) return p.id.trim()
  } catch { /* no passport in the element's folder: the name comes from the environment */ }
  return ownId()
}

/** The wake text: what fired and what to do. It is in English for the agent; the person's words stay as said. */
export function alarmText(s: CronSchedule): string {
  const word = "Working process:"
  const said = s.saidAt ? `, set ${s.saidAt}` : ""
  return `${word} Your alarm fired — the calendar entry «${s.name ?? s.id}» (id ${s.id}${said}; ${s.start} ${s.time}, repeat ${s.repeat}). ` +
    `Its words: «${wordsOf(s)}». Do what the entry asks. Words for the person go to the core's main agent: ` +
    `npm run tell-core -- --alarm "<the words>" (skill schedule-cron-automations-calendar-reminders-recurring-and-one-time-tasks). ` +
    "Nothing else: no plan, no build. Then finish as usual."
}

/** Wake the own agent. The answer goes to `data/cron-runs.jsonl`, and the core's calendar shows it. */
export async function wakeOwnAgent(s: CronSchedule): Promise<{ ok: boolean; detail: string }> {
  if (!wordsOf(s)) return { ok: false, detail: "no message text" }
  const me = elementId()
  const core = coreUrl()
  const key = process.env.SETTINGS_SECRET?.trim()
  if (!me) return { ok: false, detail: "this element has no id (OWN-SERVICE-PROPS.json → id)" }
  if (!core) return { ok: false, detail: "the core's address is unknown (NODE_DOMAIN_FILE → logs/runtime.json)" }
  if (!key) return { ok: false, detail: "no node key (SETTINGS_SECRET)" }
  try {
    const r = await fetch(`${core}/api/agents/wake`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-node-key": key },
      body: JSON.stringify({ service: me, from: me, reason: "alarm", about: `alarm: ${s.name ?? s.id}`.slice(0, 300), text: alarmText(s) }),
      signal: AbortSignal.timeout(30_000),
    })
    const b = (await r.json().catch(() => ({}))) as { ok?: boolean; pending?: boolean; already?: boolean; queued?: string; reason?: string; freeMb?: number; perSessionMb?: number }
    if (!b.ok) return { ok: false, detail: `the core answered ${r.status}: ${b.reason ?? "no reason"}${b.reason === "memory" ? ` (free ${b.freeMb} MB, a session needs ${b.perSessionMb} MB)` : ""}` }
    return { ok: true, detail: b.pending ? "the person is asked in Telegram first (the core has no alarm door yet)" : b.already ? "pasted into the agent's live session" : b.queued ? `queued after the ${b.queued} pass` : "the agent woke" }
  } catch (e) {
    return { ok: false, detail: `the core did not answer: ${(e as Error).message}` }
  }
}
