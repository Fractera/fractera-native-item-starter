// The element's environment is live: `refreshEnv()` sets changed values from ELEMENT_DIR/.env.local and removes removed ones, without a deploy.
// ⚠ Measured on fractera.ai: a new STRIPE_WEBHOOK_SECRET still gave 503 no_webhook_secret after a restart. The live server runs from
// `.next-a|b/standalone` and Next loads the build's copy of `.env.local`. 🔒 So the element's own file is the truth; `startLiveEnv()` watches it.
// 🛑 Not live: NEXT_PUBLIC_* (baked into the build) and a value copied into a module-scope constant (scripts/check-live-env.mjs refuses it).
// PORT, HOSTNAME and NODE_ENV belong to the node's process manager and are never touched. Values are never printed, only names.
import { readFileSync, statSync, watch } from 'node:fs'
import { join, resolve } from 'node:path'

/** Names the file never overrides: the node's process manager owns them, or the build baked them. */
export const FIXED = /^(NODE_ENV|PORT|HOSTNAME|ELEMENT_DIR|NEXT_PUBLIC_.*|NEXT_.*|__NEXT.*)$/

/**
 * Set from the file only while the process has none: the data folder a process started with stays its folder until it ends. A live
 * switch would split its data in two — and a test that points SERVICE_DATA_DIR at a temporary folder would write into the real one.
 */
export const KEPT = /^SERVICE_DATA_DIR$/

export function envFile() {
  return join(resolve(process.env.ELEMENT_DIR?.trim() || process.cwd()), '.env.local')
}

/** KEY=VALUE lines of a dotenv file; `export ` prefix, comments, blank lines and quotes handled like Next's loader for plain values. */
export function parseEnv(text) {
  const out = new Map()
  for (const raw of String(text).split(/\r?\n/)) {
    const m = raw.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/)
    if (!m) continue
    let v = m[2].trim()
    const q = v[0]
    if ((q === '"' || q === "'") && v.length > 1 && v.endsWith(q)) v = v.slice(1, -1)
    else v = v.replace(/\s+#.*$/, '')
    if (q === '"') v = v.replace(/\\n/g, '\n')
    out.set(m[1], v)
  }
  return out
}

const state = { stamp: '', owned: new Set() }

/**
 * Bring `env` to the element's file. Returns the names that changed (never values). A missing file changes nothing: an element
 * without one lives on the environment it was started with.
 */
export function refreshEnv({ file = envFile(), env = process.env, memo = state } = {}) {
  let st
  try { st = statSync(file) } catch { return { changed: [] } }
  const stamp = `${st.mtimeMs}:${st.size}`
  if (stamp === memo.stamp) return { changed: [] }
  let text
  try { text = readFileSync(file, 'utf8') } catch { return { changed: [] } }
  memo.stamp = stamp
  const vars = parseEnv(text)
  const changed = []
  for (const [k, v] of vars) {
    if (FIXED.test(k)) continue
    if (KEPT.test(k)) {
      if (!env[k]) { env[k] = v; changed.push(k) }
      continue
    }
    memo.owned.add(k)
    if (env[k] !== v) { env[k] = v; changed.push(k) }
  }
  for (const k of [...memo.owned]) {
    if (vars.has(k)) continue
    memo.owned.delete(k)
    if (k in env) { delete env[k]; changed.push(k) }
  }
  return { changed }
}

/** One variable, read fresh: the file is checked first (one stat). */
export function liveEnv(name) {
  refreshEnv()
  return process.env[name]
}

let watching = null

/** Apply the file now and follow it: a folder watch (the screens replace the file by a rename), events gathered for 150 ms. */
export function startLiveEnv() {
  const first = refreshEnv()
  if (first.changed.length) console.log(`[env] the element's .env.local applied: ${first.changed.join(', ')}`)
  if (watching) return
  const file = envFile()
  const dir = resolve(file, '..')
  let pending = null
  try {
    watching = watch(dir, { persistent: false }, (_event, name) => {
      if (name && !String(name).startsWith('.env')) return
      if (pending) return
      pending = setTimeout(() => {
        pending = null
        const r = refreshEnv({ file })
        if (r.changed.length) console.log(`[env] live without a deploy: ${r.changed.join(', ')}`)
      }, 150)
      pending.unref?.()
    })
    watching.on('error', () => { watching = null })
  } catch (e) {
    console.warn(`[env] cannot watch ${dir}: ${e?.message ?? e} — keys read through liveEnv() stay live, other variables wait for a restart`)
  }
}
