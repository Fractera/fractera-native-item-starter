import { readFileSync } from "node:fs"
import { join } from "node:path"

// The name of this element, read from its passport at start.
// 🔒 Do not hardcode it or bake it in at build: one build is copied into every new element, so all of them would get the same name.
// ⚠ The source of signals keeps one record per subscriber: an element born with the name "root" would take over the site's subscription,
// and the site would stop getting theme changes.
// Order: the passport `OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json` in the start folder, then `ITEM_ID`, then `null` (no name: do not subscribe).

let cached: string | null | undefined

export function ownId(): string | null {
  if (cached !== undefined) return cached
  try {
    const p = JSON.parse(readFileSync(join(process.cwd(), "OWN-SERVICE-PROPS", "OWN-SERVICE-PROPS.json"), "utf8")) as { id?: unknown }
    if (typeof p.id === "string" && p.id.trim()) return (cached = p.id.trim())
  } catch { /* no passport nearby, look at the environment */ }
  const env = process.env.ITEM_ID?.trim()
  return (cached = env || null)
}
