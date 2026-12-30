// GIVE THE ELEMENT'S DESCRIPTION TO THE NODE'S CORE: `npm run describe:publish`, after the commit of the passport in `OWN-SERVICE-PROPS/`
// (`shortDescription`; the card's skills are in `OWN-SERVICE-PROPS/A2A-CARD.json`). The core checks its form and puts it in the node registry.
// 🔒 The core is called over the machine's loopback, and its port is asked from the node: `NODE_DOMAIN_FILE` points to `<node>/logs/domain.json`,
// and `logs/runtime.json` beside it holds the core's port. The public address does not fit: over the internet the door asks for a sign-in,
// while a call from the machine itself counts as the architect.

import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"

const root = process.cwd()

function envFile() {
  const out = {}
  try {
    for (const line of readFileSync(join(root, ".env.local"), "utf8").split(/\r?\n/)) {
      const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/)
      if (m) out[m[1]] = m[2].trim()
    }
  } catch { /* No file: only the process environment is used. */ }
  return out
}

const env = { ...envFile(), ...process.env }

function ownId() {
  try {
    const id = JSON.parse(readFileSync(join(root, "OWN-SERVICE-PROPS", "OWN-SERVICE-PROPS.json"), "utf8")).id
    if (typeof id === "string" && id) return id
  } catch { /* No passport. */ }
  return env.ITEM_ID?.trim() || null
}

function coreUrl() {
  const domainFile = env.NODE_DOMAIN_FILE?.trim()
  if (domainFile) {
    try {
      // The host is the one the core listens on (`runtime.json` → hostname): its `localhost` can be IPv6, and then 127.0.0.1 does not answer.
      const rt = JSON.parse(readFileSync(join(dirname(dirname(domainFile)), "logs", "runtime.json"), "utf8"))
      if (Number.isInteger(rt.port)) return `http://${typeof rt.hostname === "string" && rt.hostname ? rt.hostname : "localhost"}:${rt.port}`
    } catch { /* The node did not say the port. */ }
  }
  const a = env.ARCHITECT_URL?.trim()
  return a && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(a) ? a.replace(/\/+$/, "") : null
}

const WORDS = {
  "summary-not-written": "shortDescription in OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json is empty or still the template/birth text — write what this element does (skill passport-description)",
  "provides-bad-shape": "provides must be 1–40 different names of latin letters, digits and dashes (for example price-list); a core older than 1.3.47 takes 20",
  "not-a-born-element": "the node does not know this element as a born one",
  "registry-failed": "the node could not write its registry",
  "temporary-address": "the core refused a request through its temporary public address",
}

const id = ownId()
const core = coreUrl()
if (!id) { console.error("DESCRIBE_FAILED: this element has no id (OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json → id)"); process.exit(1) }
if (!core) { console.error("DESCRIBE_FAILED: the node core address is unknown here (NODE_DOMAIN_FILE → logs/runtime.json)"); process.exit(1) }

try {
  const r = await fetch(`${core}/api/architect/items/${encodeURIComponent(id)}/describe`, { method: "POST", signal: AbortSignal.timeout(20000) })
  const j = await r.json().catch(() => ({}))
  if (r.ok && j.ok) {
    console.log(`DESCRIBE_OK: the core took the description of «${id}» into the node registry.`)
    process.exit(0)
  }
  console.error(`DESCRIBE_FAILED (${r.status}): ${WORDS[j.error] ?? j.error ?? "no answer"}`)
  process.exit(1)
} catch (e) {
  console.error(`DESCRIBE_FAILED: the core did not answer at ${core} — ${e instanceof Error ? e.message : e}`)
  process.exit(1)
}
