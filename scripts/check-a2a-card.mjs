// Guard of the element's A2A card, for what the core's passport guard (`npm run check:passport`) does not check. Skill: describe-element.
// Each id in the extension's `a2aSkills` exists in `skills` and has no `http-door` tag.
// A skill outside `a2aSkills` is an HTTP door: tag `http-door`, "Not over A2A" in its description, at least one door in `doors`.
// Each `consumes` link has a protocol (`i2i` | `a2a`), an API `via` (`http` path, `mcp` tool, `a2a-skill` skill) and, except A2A, a `base`.
// Without this a stranger's agent sends an A2A message where HTTP is expected, or the reverse.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const EXT = 'https://fractera.ai/a2a/ext/node/v1'
const file = join(process.cwd(), 'OWN-SERVICE-PROPS', 'A2A-CARD.json')
const errors = []
let card
try { card = JSON.parse(readFileSync(file, 'utf8')) } catch (e) {
  console.log(`  ERROR: cannot read OWN-SERVICE-PROPS/A2A-CARD.json, ${e.message}`)
  console.log('\n===A2A_CARD_FAILED=== errors: 1')
  process.exit(1)
}
const skills = Array.isArray(card.skills) ? card.skills : []
const ext = (card.capabilities?.extensions ?? []).find((e) => e?.uri === EXT)?.params ?? {}
const a2a = new Set(Array.isArray(ext.a2aSkills) ? ext.a2aSkills : [])
const doors = Array.isArray(ext.doors) ? ext.doors : []
const ids = new Set(skills.map((s) => s?.id))

for (const id of a2a) if (!ids.has(id)) errors.push(`a2aSkills names «${id}», but skills does not have it`)
for (const s of skills) {
  const tags = Array.isArray(s?.tags) ? s.tags : []
  if (a2a.has(s.id)) {
    if (tags.includes('http-door')) errors.push(`skill «${s.id}» goes over A2A but is tagged http-door`)
    continue
  }
  if (!tags.includes('http-door')) errors.push(`skill «${s.id}» does not go over A2A (not in a2aSkills): add the tag http-door`)
  if (!/Not over A2A/.test(String(s?.description ?? ''))) errors.push(`skill «${s.id}»: the description does not say “Not over A2A: an HTTP door — …”`)
  if (!doors.some((d) => d?.skill === s.id)) errors.push(`skill «${s.id}» is tagged as an HTTP door, but the extension's doors has no door for it`)
}

const consumes = Array.isArray(ext.consumes) ? ext.consumes : []
for (const c of consumes) {
  const who = `consumes «${c?.from ?? '?'}/${c?.skill ?? '?'}»`
  if (!['i2i', 'a2a'].includes(c?.protocol)) errors.push(`${who}: protocol must be i2i or a2a`)
  const v = c?.via
  if (!v || !['http', 'mcp', 'a2a-skill'].includes(v.kind)) { errors.push(`${who}: via.kind must be http, mcp or a2a-skill`); continue }
  if (v.kind === 'http' && !v.path) errors.push(`${who}: add via.path for http`)
  if (v.kind === 'mcp' && !v.tool) errors.push(`${who}: add via.tool for mcp`)
  if (v.kind === 'a2a-skill' && !v.skill) errors.push(`${who}: add via.skill for a2a-skill`)
  if (v.kind !== 'a2a-skill' && !v.base) errors.push(`${who}: add via.base, where the address comes from`)
}

// Each door of the element is named in the card, in `doors` or under a `private` prefix.
// The node learns what the element can do only from the card: a door missing there does not exist for neighbours.
// Folder to address: `(…)` groups are not part of it; `[x]`, `[...x]` and `:x` are one parameter; `/api/a2a` is the A2A endpoint itself.
const norm = (p) => p.replace(/\/\([^/]+\)/g, '').replace(/\[\.\.\.[^\]]+\]|\[[^\]]+\]|:[A-Za-z0-9_]+/g, '*').replace(/\/+$/, '')
const APP = join(process.cwd(), 'app')
const routeFiles = []
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) { if (name !== 'node_modules' && !name.startsWith('_')) walk(p) } else if (/^route\.(ts|tsx|js|mjs)$/.test(name)) routeFiles.push(p)
  }
}
try { walk(APP) } catch { /* no app/ folder means no doors */ }
const named = doors.map((d) => norm(String(d?.path ?? '')))
const hidden = (Array.isArray(ext.private) ? ext.private : []).map((p) => norm(String(p)))
/** One file answers at every address of own/addresses, so it stands in the card under their names and not under its own. */
const ADDRESSES = '[name]/[[...path]]'
const addresses = (() => { try { return JSON.parse(readFileSync(join(process.cwd(), 'own', 'addresses.json'), 'utf8')) } catch { return [] } })()
const at = routeFiles.flatMap((f) => {
  const folder = relative(APP, f).split(sep).slice(0, -1).join('/')
  return folder === `api/${ADDRESSES}` ? addresses.map((name) => ({ f: join('own', 'addresses', `${name}.mjs`), url: `/api/${name}` })) : [{ f: relative(process.cwd(), f), url: norm('/' + folder) }]
})
let checked = 0
for (const { f, url } of at) {
  if (!/(^|\/)api(\/|$)/.test(url)) continue
  checked++
  if (url === '/api/a2a' || named.includes(url) || hidden.some((h) => url === h || url.startsWith(`${h}/`))) continue
  errors.push(`door ${url} (${f.split(sep).join('/')}) is not named in the card: npm run own writes the tools and the addresses of own/ into it; any other door gets a line in doors, or in private if it is not for neighbours`)
}
console.log(`doors in app: ${checked}`)

console.log(`links: ${consumes.length} · skills: ${skills.length} · over A2A: ${a2a.size} · HTTP doors: ${skills.length - [...ids].filter((i) => a2a.has(i)).length}`)
for (const e of errors) console.log(`  ERROR: ${e}`)
if (errors.length) {
  console.log(`\n===A2A_CARD_FAILED=== errors: ${errors.length}`)
  process.exit(1)
}
console.log('\n===A2A_CARD_OK=== no errors')
