// At server start the element pulls new settings from CONFIG and subscribes to its signal at `/api/settings/changed`.
// Without CONFIG it uses its own files.
// 🔒 CONFIG is never polled: it sends the signal only after a person saves. The design stays in the element's own DESIGN-CONFIG.
// The only timer of the element: `OWN-SERVICE-PROPS/CRON.json` and `data/cron.json`, checked once a minute (`lib/cron/runner.ts`).
// It adds no process, and a run missed while the computer is off is not caught up. The alarm wakes a build session (`lib/cron/wake.ts`).
// The subscriber name comes from the passport (`lib/own-id.ts`), never "root": the source keeps one record per name.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return
  // The person's clock is set before any hour is read: the calendar, the day of a record and every «today» below count in it.
  const { setClock } = await import("./lib/clock.mjs")
  const clock = setClock()
  if (clock.from === "machine") console.warn(`[clock] nobody said the person's time zone: this element lives by the machine's, ${clock.tz}`)
  else console.log(`[clock] ${clock.tz} (the ${clock.from}'s)`)
  // The element's .env.local is applied at start and then watched: a key that a screen writes works without a deploy.
  const { startLiveEnv } = await import("./lib/live-env.mjs")
  startLiveEnv()
  const { ownId } = await import("./lib/own-id")
  const who = ownId()
  if (!who) console.warn("[settings] the element has no name (passport OWN-SERVICE-PROPS/ → id or ITEM_ID): not subscribing to signals")
  if (process.env.CONFIG_SERVICE_URL?.trim()) {
    const { pullProjectSettings } = await import("./lib/project-settings")
    const r = await pullProjectSettings()
    if (r.ok) console.log(`[settings] project settings: ${r.changed ? "new copy received" : "copy is up to date"} (${r.version})`)
    else console.warn(`[settings] the settings element did not answer: ${r.reason}, working from the previous copy`)
    const { subscribeToConfig } = await import("./lib/settings-listener")
    const s = who ? await subscribeToConfig(who) : { ok: false as const, reason: "no-id" }
    if (s.ok) console.log(`[settings] subscribed to the CONFIG signal: ${s.url}`)
    else console.warn(`[settings] subscription to the CONFIG signal failed: ${s.reason}${"detail" in s && s.detail ? ` (${s.detail})` : ""}, changes will arrive at the next start`)
  }
  // A job that a stop left unfinished goes on (an element that offers no tool reads nothing).
  const { resumeRequests } = await import("./lib/requests/here")
  resumeRequests()
  const { startCron } = await import("./lib/cron/runner")
  startCron()
}
