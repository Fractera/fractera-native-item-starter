// `npm run pages:refresh` checks the pages (`npm run check:site`) and redraws them now; a red check redraws nothing.
// They are static and update every five minutes: the first visit after that still shows the old one.
// After a text change this calls the element's door `POST /api/revalidate` on this machine, and the next visit shows the new version.
// 🔒 The key `REVALIDATE_SECRET` (environment or `.env.local`) goes in the `Authorization` header, never in the address.
// A key in the address stays in browser history, logs and `Referer`, and a static page that reads address parameters stops being static.
// 🔒 Never use `AUTH_SECRET` here: it signs sessions.
import { spawnSync } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..')

function envValue(name) {
  if (process.env[name]?.trim()) return process.env[name].trim()
  const file = join(ROOT, '.env.local')
  if (!existsSync(file)) return ''
  const m = readFileSync(file, 'utf8').match(new RegExp(`^${name}=(.*)$`, 'm'))
  return m ? m[1].trim().replace(/^["']|["']$/g, '') : ''
}

if (spawnSync(process.execPath, [join(ROOT, 'scripts', 'check-site.mjs')], { stdio: 'inherit' }).status !== 0) {
  console.error('===PAGES_REFRESH_FAILED=== the pages are not true yet, the lines above say where')
  process.exit(1)
}

const port = envValue('PORT') || '3000'
const secret = envValue('REVALIDATE_SECRET')
const url = `http://127.0.0.1:${port}/api/revalidate`

try {
  const r = await fetch(url, { method: 'POST', headers: secret ? { authorization: `Bearer ${secret}` } : {} })
  const body = await r.text()
  if (!r.ok) {
    console.error(`===PAGES_REFRESH_FAILED=== ${url} → ${r.status} ${body.slice(0, 200)}`)
    process.exit(1)
  }
  console.log(`===PAGES_REFRESH_OK=== ${url} → ${r.status}: the pages will be redrawn on the next visit`)
} catch (e) {
  console.error(`===PAGES_REFRESH_FAILED=== ${url} does not answer: ${e instanceof Error ? e.message : String(e)}. Is the element running?`)
  process.exit(1)
}
