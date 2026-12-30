import "server-only"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { validateConfig } from "@/config/config-validate"
import { DEFAULT_DESIGN_CONFIG, type DesignConfig } from "@/config/design-config.defaults"
import { designConfigSchema } from "@/config/design-config.schema"
import { buildDesignCss, prototypeScope } from "@/lib/design-css"

// THE DESIGNS ON TRIAL. Each design drawn gets a folder `own/prototypes/<id>/` with two files made for it:
// `prototype.json` (which skill drew it, after which references, its status) and `tokens.json` (the design in the form of DESIGN-CONFIG).
// The page `/prototypes/<id>` shows the home of the site in this design.
// The design the person accepts is written into DESIGN-CONFIG (`npm run design:pin`).
export const PROTOTYPE_ID = /^[a-z0-9][a-z0-9-]{0,47}$/
export type PrototypeStatus = "draft" | "ready" | "pinned" | "archived"
export type PrototypeRef = { url: string; caption?: string }
export type Prototype = {
  id: string; skill: string; from: string; references: PrototypeRef[]; status: PrototypeStatus; createdAt: string; readyAt?: string; title?: string
}

const folder = () => join(process.cwd(), "own", "prototypes")
export const prototypeDir = (id: string): string | null => (PROTOTYPE_ID.test(id) ? join(folder(), id) : null)

function readJson<T>(file: string): T | null {
  try { return JSON.parse(readFileSync(file, "utf8")) as T } catch { return null }
}

export function readPrototype(id: string): Prototype | null {
  const dir = prototypeDir(id), p = dir ? readJson<Prototype>(join(dir, "prototype.json")) : null
  return p?.id === id ? p : null
}

/** Every design on trial, the newest first. */
export function listPrototypes(): Prototype[] {
  if (!existsSync(folder())) return []
  return readdirSync(folder())
    .filter((n) => PROTOTYPE_ID.test(n) && statSync(join(folder(), n)).isDirectory())
    .map(readPrototype).filter((p): p is Prototype => p !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function prototypeTokens(id: string): DesignConfig | null {
  const dir = prototypeDir(id), raw = dir ? readJson<Partial<DesignConfig>>(join(dir, "tokens.json")) : null
  if (!raw) return null
  const whole: DesignConfig = {
    colors: { light: raw.colors?.light ?? {}, dark: raw.colors?.dark ?? {} }, fonts: raw.fonts ?? {}, type: raw.type ?? {}, shape: raw.shape ?? {}, motion: raw.motion ?? {},
  }
  return validateConfig(designConfigSchema, whole, DEFAULT_DESIGN_CONFIG, `PROTOTYPE ${id}`)
}

export function prototypeStyle(id: string): { css: string; fontLinks: string[] } | null {
  const tokens = prototypeTokens(id)
  return tokens ? buildDesignCss(tokens, prototypeScope(id)) : null
}
