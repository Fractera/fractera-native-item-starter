// Guard of this element's A2A passport. The standard and the guard live in the node's core: `lib/a2a/STANDARD.md`, `scripts/check-passport.mjs`.
// This file only calls it: the element has no copy of its own, so that copies cannot drift apart.
// The core is found by `NODE_ITEMS_FILE` (the node's registry is in its root), else three folders up (WEB4-ITEMS/<kind>/<id>).
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

const here = process.cwd()
let items = process.env.NODE_ITEMS_FILE?.trim()
if (!items) {
  try {
    items = readFileSync(join(here, '.env.local'), 'utf8').split(/\r?\n/).find((l) => l.startsWith('NODE_ITEMS_FILE='))?.slice(16).trim()
  } catch { /* no environment file */ }
}
const candidates = [items ? dirname(dirname(items)) : null, resolve(here, '..', '..', '..')].filter(Boolean)
const core = candidates.find((c) => existsSync(join(c, 'scripts', 'check-passport.mjs')))
if (!core) {
  console.log('Node not found: the passport guard lives in the core of the node. Run the element inside a node.')
  process.exit(2)
}
const r = spawnSync(process.execPath, [join(core, 'scripts', 'check-passport.mjs'), here], { stdio: 'inherit', windowsHide: true })
process.exit(r.status ?? 1)
