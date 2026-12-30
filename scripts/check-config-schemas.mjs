// THE FILES OF THE SETTINGS SAY THE SAME AS THEIR TYPES: whoever reads APP-CONFIG/schema.json must not read yesterday's shape.
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { ROOT, renderSchemas } from "./config-schemas.shared.mjs"

const now = (f) => { try { return readFileSync(join(ROOT, f), "utf8").replace(/\r\n/g, "\n") } catch { return null } }
const old = (await renderSchemas()).filter((s) => now(s.target) !== s.text)
for (const s of old) console.error(`  ✗ ${s.target} is not what its types say: npm run build:config-schemas`)
console.log(old.length ? `===CONFIG_SCHEMAS_FAILED=== ${old.length}` : "===CONFIG_SCHEMAS_OK===")
process.exit(old.length ? 1 : 0)
