// THE TWO SETTINGS OF AN ELEMENT AS FILES FOR A READER THAT KNOWS NO TYPESCRIPT: schema.json (what may stand in it) and defaults.json (what
// stands there when nothing is said), written from config/*.schema.ts and config/*.defaults.ts.
// The TypeScript files are the source, the JSON files are generated.
import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const CONFIGS = [
  { id: "app", folder: "APP-CONFIG", schema: "appConfigSchema", defaults: "DEFAULT_APP_CONFIG" },
  { id: "design", folder: "DESIGN-CONFIG", schema: "designConfigSchema", defaults: "DEFAULT_DESIGN_CONFIG" },
]

/** A TypeScript module, built aside and taken in. The stamp of time makes node read it anew. */
async function load(esbuild, source, name) {
  const built = join(ROOT, "node_modules", ".cache", "fractera", name)
  const r = await esbuild.build({ entryPoints: [join(ROOT, source)], bundle: true, platform: "node", format: "esm", target: "node20", packages: "external", write: false, absWorkingDir: ROOT, logLevel: "silent" })
  mkdirSync(dirname(built), { recursive: true })
  writeFileSync(built, r.outputFiles[0].text)
  return import(`${pathToFileURL(built).href}?t=${Date.now()}`)
}

export async function renderSchemas() {
  const esbuild = await import("esbuild").catch(() => { throw new Error("esbuild is not installed: npm install") })
  const { z } = await import("zod"), out = []
  for (const c of CONFIGS) {
    const { [c.schema]: schema } = await load(esbuild, `config/${c.id}-config.schema.ts`, `${c.id}-schema.mjs`), { [c.defaults]: defaults } = await load(esbuild, `config/${c.id}-config.defaults.ts`, `${c.id}-defaults.mjs`)
    if (!schema || !defaults) throw new Error(`config/${c.id}-config: ${schema ? c.defaults : c.schema} is not exported`)
    out.push({ target: `${c.folder}/schema.json`, text: `${JSON.stringify(z.toJSONSchema(schema, { io: "input" }), null, 2)}\n` }, { target: `${c.folder}/defaults.json`, text: `${JSON.stringify(defaults, null, 2)}\n` })
  }
  return out
}
