// Writes schema.json and defaults.json of APP-CONFIG and DESIGN-CONFIG from their types: npm run build:config-schemas
import { writeFileSync } from "node:fs"
import { join } from "node:path"
import { ROOT, renderSchemas } from "./config-schemas.shared.mjs"

for (const s of await renderSchemas()) { writeFileSync(join(ROOT, s.target), s.text); console.log(`  ✓ ${s.target}`) }
