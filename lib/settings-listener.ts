// The listener for changes of the project settings: an edit in CONFIG reaches the service without a restart.
// How it works and how to move it to another service: `lib/settings-listener.README.md`.
// 🔒 The signal only says that the version changed. The service pulls the settings itself, as at start (`pullProjectSettings`).
// So a forged signal changes nothing beyond what is already in CONFIG.
// 🔒 It acts only when a person saves. No timers, polling or retries: a missed signal is caught up at the next start by the version.
import { timingSafeEqual } from "node:crypto"
import { callTool, pullProjectSettings, type PullResult } from "@/lib/project-settings"

/** The address of this service's door for the CONFIG signal. Inside the node: loopback and the service's own port. */
export function listenerUrl(): string | null {
  const port = Number(process.env.PORT)
  return Number.isInteger(port) && port > 0 ? `http://127.0.0.1:${port}/api/settings/changed` : null
}

export type SubscribeResult = { ok: true; url: string } | { ok: false; reason: string; detail?: string }

/** Subscribe to the CONFIG signal. Called at every start: CONFIG keeps one record per address. */
export async function subscribeToConfig(who: string): Promise<SubscribeResult> {
  const base = process.env.CONFIG_SERVICE_URL?.trim().replace(/\/+$/, "")
  const key = process.env.SETTINGS_SECRET?.trim()
  const url = listenerUrl()
  if (!base) return { ok: false, reason: "no-config-element" }
  if (!key) return { ok: false, reason: "no-settings-key" }
  if (!url) return { ok: false, reason: "no-port" }
  try {
    await callTool(base, key, "subscribe", { url, who })
    return { ok: true, url }
  } catch (err) {
    return { ok: false, reason: "subscribe-failed", detail: err instanceof Error ? err.message : String(err) }
  }
}

/** Did the signal come with the node key? It is the same key the service reads CONFIG with. */
export function signalKeyOk(given: string | null): boolean {
  const expected = process.env.SETTINGS_SECRET ?? ""
  const g = given ?? ""
  if (!expected || g.length !== expected.length) return false
  return timingSafeEqual(Buffer.from(g), Buffer.from(expected))
}

/** Handle the signal: pull the settings. The door refreshes the pages, as that works only in a route handler. */
export function onSettingsSignal(): Promise<PullResult> {
  return pullProjectSettings()
}
