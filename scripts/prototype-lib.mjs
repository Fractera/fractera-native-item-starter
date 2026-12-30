// THE DESIGN PROTOTYPES OF THIS ELEMENT: what `npm run prototype` and its check share. A prototype is a folder of data, own/prototypes/<id>/:
// prototype.json (whose skill made it, the examples, where it stands), tokens.json (the whole look), DESIGN.md (the rules tokens cannot
// hold), shots/desktop.png and shots/mobile.png. The site shows its own home page in these tokens at /prototypes/<id>: no page and no code
// is written for it, so a look is tried on the real words. The one that wins becomes DESIGN-CONFIG, all of them go to own/prototypes/_archive.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export const ROOT = process.env.ELEMENT_DIR?.trim() || process.cwd()
export const ID = /^[a-z0-9][a-z0-9-]{0,47}$/
export const SKILL_MARK = /^[a-zA-Z0-9][a-zA-Z0-9._:/@-]{0,119}$/
export const STATUSES = ['draft', 'ready', 'pinned', 'archived']
export const BRANCHES = ['colors', 'fonts', 'type', 'shape', 'motion']
export const folder = (root = ROOT) => join(root, 'own', 'prototypes')
export const archive = (root = ROOT) => join(folder(root), '_archive')
export const designFile = (root = ROOT) => join(root, 'DESIGN-CONFIG', 'design-config.json')
export const passportFile = (root = ROOT) => join(root, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json')
export const prototypes = (root = ROOT) => (existsSync(folder(root)) ? readdirSync(folder(root)).filter((n) => ID.test(n)).sort() : [])
export const readJson = (file) => { try { return JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) } catch { return null } }

const isObj = (v) => typeof v === 'object' && v !== null && !Array.isArray(v)
/** A value goes into a style sheet as it stands: nothing that closes a rule or opens another. */
const safe = (v) => typeof v === 'string' && v.trim() !== '' && !/[{}<>;]/.test(v)
const within = (v, lo, hi) => v === undefined || (typeof v === 'number' && v >= lo && v <= hi)

export function tokenProblems(t) {
  if (!isObj(t)) return ['tokens.json is missing or is not an object']
  const out = [], say = (ok, what) => { if (!ok) out.push(`tokens.json: ${what}`) }
  for (const k of Object.keys(t)) say(BRANCHES.includes(k), `unknown branch “${k}” (there are ${BRANCHES.join(', ')})`)
  for (const theme of ['light', 'dark']) for (const [role, v] of Object.entries(t.colors?.[theme] ?? {})) say(safe(v), `colors.${theme}.${role} is not a colour`)
  for (const [role, f] of Object.entries(t.fonts ?? {})) say(['heading', 'body', 'mono'].includes(role) && isObj(f) && safe(f.family), `fonts.${role}: a font is { "family": "…" } for heading, body or mono`)
  say(within(t.type?.scale, 0.75, 1.5), 'type.scale is 0.75 to 1.5')
  say(within(t.type?.leading, 1, 2.2), 'type.leading is 1 to 2.2')
  say(t.type?.headingWeight === undefined || (within(t.type.headingWeight, 300, 900) && t.type.headingWeight % 100 === 0), 'type.headingWeight is 300 to 900 in hundreds')
  say(within(t.shape?.spaceScale, 0.5, 2), 'shape.spaceScale is 0.5 to 2')
  for (const k of ['radius', 'borderWidth', 'appWidth', 'heroWidth']) say(t.shape?.[k] === undefined || safe(t.shape[k]), `shape.${k} is not a size`)
  say(t.shape?.shadow === undefined || ['none', 'soft', 'medium', 'strong'].includes(t.shape.shadow), 'shape.shadow is none, soft, medium or strong')
  say(t.motion?.speed === undefined || ['none', 'fast', 'normal', 'slow'].includes(t.motion.speed), 'motion.speed is none, fast, normal or slow')
  return out
}

export function recordProblems(p, id) {
  if (!isObj(p)) return ['prototype.json is missing or is not an object']
  const out = [], say = (ok, what) => { if (!ok) out.push(`prototype.json: ${what}`) }
  say(p.id === id, `the id “${p.id}” is not the name of the folder`)
  say(typeof p.skill === 'string' && SKILL_MARK.test(p.skill), '“skill” is the mark of the design skill that made it')
  say(STATUSES.includes(p.status), `“status” is one of ${STATUSES.join(', ')}`)
  say(Array.isArray(p.references) && p.references.every((r) => isObj(r) && /^(https?:\/\/|\/)/.test(r.url ?? '')), '“references” is a list of { "url", "caption" }')
  say(typeof p.createdAt === 'string', '“createdAt” is missing')
  return out
}
