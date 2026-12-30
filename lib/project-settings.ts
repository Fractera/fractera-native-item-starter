// No `import "server-only"`: `instrumentation.ts` also calls this module, and the react-server condition is not set there.
// `fs` keeps the module out of the browser: a client build that imports it fails.
import { readFileSync, writeFileSync, renameSync, mkdirSync, unlinkSync, existsSync } from "fs"
import { join, dirname } from "path"
import { linkOn } from "./own-site"

// The site takes the project settings from the "config" element by its own choice.
// 🔒 Without it (`CONFIG_SERVICE_URL` is empty) the site uses its own files.
// It pulls over MCP at start (`instrumentation.ts`) and on the signal to `/api/settings/changed` (`lib/settings-listener.ts`).
// No timers, no polling.
// 🔒 The last copy is a file in `SERVICE_DATA_DIR`: it survives a restart and an unreachable element.
// Next to the code, the next build would erase it.
// 🔒 Readers stay synchronous. The copy holds only the owner's decisions (`patches`), so "not said" differs from "chose the default"
// (`featureDecided`).
// No copy: the site's own files apply (`APP-CONFIG/…`).

export type SettingsKind = "app" | "platform" | "design"
const KINDS: SettingsKind[] = ["app", "platform", "design"]

/** A record of the node's catalogue: an element's main page for the "All projects" tab. */
/** `off`: the node turned the element off; `href` leads to its core section (path from the core root), `mark` labels it. */
export type CatalogEntry = { id: string; title: string; description: string; href: string | null; local: string | null; kind: "custom" | "native"; off?: boolean; mark?: string }
type Catalog = { updatedAt?: string; byLang: Record<string, CatalogEntry[]> }

type Copy = {
  receivedAt: string
  from: string
  version: string
  patches: Record<SettingsKind, Record<string, unknown>>
  catalog?: Catalog | null
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v)

export function projectSettingsCopyPath(): string {
  const dir = process.env.SERVICE_DATA_DIR?.trim() || join(process.cwd(), "data")
  return join(dir, "project-settings.json")
}

function readCopy(): Copy | null {
  try {
    const raw = JSON.parse(readFileSync(projectSettingsCopyPath(), "utf8")) as Copy
    return isObj(raw) && isObj(raw.patches) ? raw : null
  } catch {
    return null
  }
}

/**
 * The owner's decisions of one kind from the last copy, or `null` when there is no copy (the element never answered).
 * `null` means "read your own file", an empty object means "the owner changed nothing".
 */
export function projectSettingsPatch(kind: SettingsKind): Record<string, unknown> | null {
  // The link with CONFIG is off: the element lives by its own files.
  if (!linkOn("config")) return null
  const copy = readCopy()
  if (!copy) return null
  const patch = copy.patches[kind]
  return isObj(patch) ? patch : {}
}

/**
 * The cards of the "All projects" tab for `lang` (else English). Empty when the link with CONFIG is off or there is no catalogue.
 * ⚠ A node without its own domain gives `href: null` on every card: then the card leads to `local`, which works for the owner on this computer.
 * An element that is off leads to its section of the core (`ARCHITECT_URL`). Without that address it has no card.
 */
export function projectCatalog(lang: string): CatalogEntry[] {
  if (!linkOn("config")) return []
  const byLang = readCopy()?.catalog?.byLang
  if (!isObj(byLang)) return []
  const list = byLang[lang] ?? byLang.en ?? []
  if (!Array.isArray(list)) return []
  const core = (process.env.ARCHITECT_URL ?? "").trim().replace(/[/]+$/, "")
  const out: CatalogEntry[] = []
  for (const e of list) {
    if (!isObj(e) || typeof e.id !== "string") continue
    const entry = e as CatalogEntry
    const href = entry.off
      ? (typeof entry.href === "string" && entry.href.startsWith("/") && core ? `${core}${entry.href}` : null)
      : (typeof entry.href === "string" && entry.href ? entry.href : typeof entry.local === "string" && entry.local ? entry.local : null)
    if (href) out.push({ ...entry, href })
  }
  return out
}

// An MCP client in one function. The server is MCP Streamable HTTP without sessions: `tools/call` needs no handshake.
// The answer is JSON or an event stream (`data: {…}`), both are read. An `isError` answer is thrown with its text (for example, a wrong key).
export async function callTool(base: string, key: string, name: string, args: Record<string, unknown> = {}): Promise<unknown> {
  const res = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "x-settings-key": key },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  })
  if (!res.ok) throw new Error(`http-${res.status}`)
  const text = await res.text()
  const line = text.trimStart().startsWith("{") ? text : text.split("\n").find((l) => l.startsWith("data:"))?.slice(5) ?? ""
  const msg = JSON.parse(line) as { result?: { isError?: boolean; content?: { type: string; text: string }[] }; error?: { message?: string } }
  if (msg.error) throw new Error(`mcp: ${msg.error.message ?? "error"}`)
  const out = msg.result?.content?.find((c) => c.type === "text")?.text ?? ""
  if (msg.result?.isError) throw new Error(out || "tool-error")
  return JSON.parse(out)
}

export type PullResult =
  | { ok: true; changed: boolean; version: string }
  | { ok: false; reason: string; detail?: string }

/**
 * Ask the element over MCP and write the copy if the decisions changed. A refusal erases nothing: the old copy stays.
 * `changed` says whether the fingerprint changed, so the update door does not reset the cache for nothing.
 */
export async function pullProjectSettings(): Promise<PullResult> {
  const base = process.env.CONFIG_SERVICE_URL?.trim().replace(/\/+$/, "")
  const key = process.env.SETTINGS_SECRET?.trim()
  // This node has no config element: that is a normal answer, not a failure. The site lives by its own files.
  if (!base) return { ok: false, reason: "no-config-element" }
  if (!linkOn("config")) return { ok: false, reason: "config-disconnected" }
  if (!key) return { ok: false, reason: "no-settings-key" }

  const before = readCopy()
  let patches: Record<string, unknown>
  let version: string
  let catalog: Catalog | null = null
  try {
    const v = (await callTool(base, key, "settings_version")) as { version?: unknown }
    if (typeof v?.version !== "string") return { ok: false, reason: "bad-answer" }
    if (before && before.version === v.version) return { ok: true, changed: false, version: v.version }
    const got = (await callTool(base, key, "get_project_settings")) as { version?: unknown; patches?: unknown; catalog?: unknown }
    if (typeof got?.version !== "string" || !isObj(got.patches) || !KINDS.every((k) => isObj((got.patches as Record<string, unknown>)[k]))) {
      return { ok: false, reason: "bad-answer" }
    }
    patches = got.patches
    version = got.version
    // The node's catalogue travels in the same copy. A CONFIG without a catalogue (before v1.1.0) gives `null`.
    if (isObj(got.catalog) && isObj(got.catalog.byLang)) catalog = got.catalog as Catalog
  } catch (err) {
    return { ok: false, reason: "unreachable", detail: err instanceof Error ? err.message : String(err) }
  }

  const copy: Copy = { receivedAt: new Date().toISOString(), from: `${base}/mcp`, version, patches: patches as Copy["patches"], catalog }
  const file = projectSettingsCopyPath()
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
  try {
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(tmp, JSON.stringify(copy, null, 2) + "\n", "utf8")
    renameSync(tmp, file) // a reader never sees a half-written file
  } catch (err) {
    if (existsSync(tmp)) try { unlinkSync(tmp) } catch { /* already gone */ }
    return { ok: false, reason: "write-failed", detail: err instanceof Error ? err.message : String(err) }
  }
  return { ok: true, changed: true, version }
}
