import { join } from "node:path"
import { neighbourFetch } from "@/lib/neighbour.mjs"
import ledger from "@/lib/usage-ledger.cjs"
import { ENGINES, GROUPS, VERSIONS } from "@/own/index.mjs"
import { keyOf, selfId } from "./keys.mjs"
import { createRequests } from "./requests.mjs"

// THE ONE KEEPER OF THIS SERVER: every door speaks to the same one, whatever bundle it was built into.
const box = globalThis as { __requests?: ReturnType<typeof createRequests> }

export function requests(): ReturnType<typeof createRequests> {
  return (box.__requests ??= createRequests({
    dir: join(process.env.SERVICE_DATA_DIR?.trim() || join(process.cwd(), "data"), "requests"),
    self: selfId(),
    groups: GROUPS,
    engines: ENGINES,
    versions: VERSIONS,
    keyOf: (who, sheet) => keyOf(who, sheet),
    tell: async (who, door, body) => {
      if (who === "node") return
      const r = await neighbourFetch(who, door, { method: "POST", body: JSON.stringify(body), signal: AbortSignal.timeout(10_000) })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
    },
    ledger: (line) => ledger.record(line),
  }))
}

/** Called at the start of the server: the work that a stop cut in the middle goes on. */
export function resumeRequests(): void {
  const began = requests().resume()
  if (began) console.log(`[requests] ${began} go on after a stop`)
}
