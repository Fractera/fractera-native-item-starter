import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, unlinkSync } from "fs"
import { dirname, join } from "path"
import { designConfigSchema } from "@/config/design-config.schema"
import { DEFAULT_DESIGN_CONFIG } from "@/config/design-config.defaults"
import { validateConfig } from "@/config/config-validate"

// The only place in this layer that writes `DESIGN-CONFIG/design-config.json`, called by the settings door `app/api/settings/design`.
// It writes a patch, never a snapshot: `fonts`, `type`, `shape`, `colors` change one at a time. The disk is read at the moment of writing.
// The merge goes deep, or a change of one `light` colour would erase all of `dark`. The write is atomic, through a temporary file.
// `null` erases a key, the only way back to the starter's default: a value the owner never chose must follow the project theme.
// ⚠ git tracks this file: it comes with the code, and a merge can bring another version over the owner's decisions.

export type WriteResult =
  | { ok: true; config: Record<string, unknown> }
  | { ok: false; reason: "bad-body" | "write-failed"; detail?: string }

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v)
}

function mergePatch(base: unknown, patch: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = isPlainObject(base) ? { ...base } : {}
  for (const [key, value] of Object.entries(patch)) {
    if (value === null) {
      delete out[key]
      continue
    }
    out[key] = isPlainObject(value) ? mergePatch(out[key], value) : value
  }
  return out
}

/** The path of the file, the same as the reader's, with the same override from the environment. */
export function getDesignConfigPath(): string {
  return process.env.DESIGN_CONFIG_PATH ?? join(process.cwd(), "DESIGN-CONFIG", "design-config.json")
}

/**
 * The raw content of the file, without defaults.
 * 🔒 `getDesignConfig()` fills values nobody chose from the project theme. Writing that to the file would make each one the owner's decision,
 * and the next version of the starter could not change any of them.
 */
export function readRawDesignConfig(): Record<string, unknown> {
  try {
    const raw = readFileSync(getDesignConfigPath(), "utf8")
    const parsed: unknown = JSON.parse(raw)
    return isPlainObject(parsed) ? parsed : {}
  } catch {
    // No file is a lawful state: the owner has not set anything yet.
    return {}
  }
}

/** Write the patch over what is on disk. Returns what the file now holds. */
export function writeDesignPatch(patch: unknown): WriteResult {
  if (!isPlainObject(patch)) {
    return { ok: false, reason: "bad-body", detail: "patch must be a JSON object" }
  }

  const path = getDesignConfigPath()
  const next = mergePatch(readRawDesignConfig(), patch)

  // The check is mild, as on read: a wrong value falls to the default, an unknown key passes. A strict one would refuse the whole file.
  // 🔒 The config merged with the defaults is checked, and the merge without defaults is written: the disk holds only what the owner touched.
  // ✗ A bare file without the `type` branch would raise a false warning about values replaced by defaults at every write.
  validateConfig(designConfigSchema, { ...DEFAULT_DESIGN_CONFIG, ...next }, DEFAULT_DESIGN_CONFIG, "DESIGN-CONFIG")

  const tmp = join(dirname(path), `.design-config.${process.pid}.${Date.now()}.tmp`)
  try {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(tmp, JSON.stringify(next, null, 2) + "\n", "utf8")
    renameSync(tmp, path)
    return { ok: true, config: next }
  } catch (e) {
    if (existsSync(tmp)) {
      try { unlinkSync(tmp) } catch { /* already gone, all the better */ }
    }
    return { ok: false, reason: "write-failed", detail: String(e) }
  }
}
