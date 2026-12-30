import "server-only"
import { readFileSync } from "fs"
import { join } from "path"
import { cache } from "react"
import { DEFAULT_DESIGN_CONFIG, type DesignConfig } from "./design-config.defaults"
import { designConfigSchema } from "./design-config.schema"
import { validateConfig } from "./config-validate"

// The reader of the live design: it reads the file from disk, `cache()` holds it for one render pass, and a missing file is normal.
// 🔒 Never import it from a client component: it uses `fs`.
// 🔒 A change applies without a build: the file is read at render, the layout lives under ISR, and `/api/revalidate` is called after a save.
// Pages stay static: `force-dynamic` makes a page dynamic, reading a file does not.

const CONFIG_PATH =
  process.env.DESIGN_CONFIG_PATH ?? join(process.cwd(), "DESIGN-CONFIG", "design-config.json")

/**
 * The live design.
 * A missing or unreadable file is normal: the owner changed nothing, and the project theme applies. One broken bracket must not crash the page.
 * 🔒 The merge is shallow, and that is enough: the six branches have a known shape.
 * A deep merge would let someone send half a branch and get a mix of two decisions of the owner.
 */
export const getDesignConfig = cache((): DesignConfig => {
  try {
    // The design is the element's own DESIGN-CONFIG, written by the element itself. The CONFIG copy carries no design.
    const raw = JSON.parse(readFileSync(CONFIG_PATH, "utf8")) as Partial<DesignConfig>
    const merged: DesignConfig = {
      colors: {
        light: raw.colors?.light ?? {},
        dark: raw.colors?.dark ?? {},
      },
      fonts: raw.fonts ?? {},
      type: raw.type ?? {},
      shape: raw.shape ?? {},
      // The motion settings.
      motion: raw.motion ?? {},
      // The `blocks` branch: the settings of the centred first screen.
      blocks: raw.blocks ?? {},
    }
    // The schema check runs after the merge: before it, every missing branch would look like a violation.
    // A wrong type of value (a number instead of a string in `radius`) gets the default of that branch.
    // A colour string is not checked at all: see the comment of the schema.
    return validateConfig(designConfigSchema, merged, DEFAULT_DESIGN_CONFIG, "DESIGN-CONFIG")
  } catch {
    return DEFAULT_DESIGN_CONFIG
  }
})

export function getDesignConfigPath(): string {
  return CONFIG_PATH
}
