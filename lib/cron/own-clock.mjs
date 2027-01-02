// THE ELEMENT'S OWN WORK EVERY MINUTE: own/clock.mjs gives out `tick({ at })`, and the one timer of the server calls it (lib/cron/runner.ts).
// Never two at once: a minute that comes while the last one still works is left out. What falls is said in the log and stops nothing.
// 🔒 The server may hold this module twice, once for the timer and once for the doors: what both must know lies on the disk or in the database, never in a variable.

const LONG = 10 * 60_000

/** @param {{ tick: (o: { at: Date }) => any } | null} clock @param {{ now?: () => number, log?: (line: string) => void }} [o] */
export function ownClock(clock, { now = Date.now, log = console.warn } = {}) {
  let since = 0, told = false
  /** @param {Date} at the minute @returns {Promise<void> | null} null: nothing was begun */
  return (at) => {
    if (!clock) return null
    if (since) {
      if (!told && now() - since > LONG) { told = true; log(`[clock] own/clock.mjs works for ${Math.round((now() - since) / 60_000)} minutes: the minutes after it are left out`) }
      return null
    }
    since = now()
    return (async () => { await clock.tick({ at }) })()
      .catch((e) => log(`[clock] own/clock.mjs failed: ${String(e?.message ?? e).slice(0, 300)}`))
      .finally(() => { since = 0; told = false })
  }
}
