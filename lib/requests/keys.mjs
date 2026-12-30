// WHO ASKS AND WHOSE KEY PAYS. The asker is named by the key of the door, never by the request.
// An engine's sheet says who pays its service:
//   payer: “caller”   the asker's own key, typed once by its person in the core's window (`ask-person --secret … --for <this element>`),
//                     kept in this element's data folder in the asker's own cell
//          “owner”    the owner of this element, and for the elements of the project alone: an app of its own never runs on the owner's money
//          “nobody”   the engine costs nothing
//   fallback: “owner-for-project”   an asker of the project that has given no key is paid for by the owner
import { readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { coreUrlOf } from '../neighbour.mjs'

const ENV_NAME = /^[A-Z][A-Z0-9_]{1,63}$/
const ID = /^[a-z0-9][a-z0-9-]{0,39}$/
const APP_TTL_MS = 60_000

/** @typedef {{ env?: string, service?: string, payer: 'caller' | 'owner' | 'nobody', fallback?: string, keys?: string }} Payer */
/** @typedef {{ ok: true, key: string | null, payer: 'asker' | 'owner' | 'nobody' } | { ok: false, code: string, whose: any, why: string, window?: string }} Key */

/** The name of whoever knocked: an element's id, or `node` for the core. @param {{ kind: string, id?: string } | null} caller */
export const callerName = (caller) => (caller?.kind === 'node' ? 'node' : caller?.kind === 'element' && ID.test(String(caller.id ?? '')) ? String(caller.id) : null)
/** This element's own id: its data folder is named by it. */
export const selfId = (env = process.env) => basename(String(env.SERVICE_DATA_DIR ?? '').trim()) || null

const readVar = (file, name) => {
  try { return readFileSync(file, 'utf8').match(new RegExp(`^${name}=(.*)$`, 'm'))?.[1].trim().replace(/^["']|["']$/g, '') ?? '' } catch { return '' }
}
/** The asker's own key, from its own cell. */
export function callerSecret(name, id, env = process.env) {
  const data = String(env.SERVICE_DATA_DIR ?? '').trim()
  return data && ENV_NAME.test(name) && ID.test(String(id ?? '')) ? readVar(join(data, 'callers', id, 'secrets.env'), name) : ''
}
/** The key of the owner of this element. */
export function ownerSecret(name, env = process.env) {
  if (!ENV_NAME.test(name)) return ''
  const now = String(env[name] ?? '').trim()
  return now || [String(env.ELEMENT_DIR ?? '').trim(), process.cwd()].filter(Boolean).map((d) => readVar(join(d, '.env.local'), name)).find(Boolean) || ''
}

const apps = new Map()
/** Is this element a part of the project or an app of its own? The core knows; its silence is “not known”. @returns {Promise<'project' | 'own' | null>} */
export async function callerApp(id, env = process.env, now = Date.now) {
  const known = apps.get(id)
  if (known && now() - known.at < APP_TTL_MS) return known.app
  const core = coreUrlOf(env), own = String(env.SETTINGS_SECRET ?? '').trim()
  if (!core || !own || !ID.test(String(id ?? ''))) return null
  try {
    const r = await fetch(`${core}/api/node/elements?id=${encodeURIComponent(id)}`, { headers: { 'X-Node-Key': own }, signal: AbortSignal.timeout(5000) })
    const b = await r.json().catch(() => null), app = r.ok && b?.ok && b.elements?.[0]?.id === id ? b.elements[0].app : null
    if (app !== 'project' && app !== 'own') return null
    apps.set(id, { app, at: now() })
    return app
  } catch { return null }
}

/** The command of the window in which the one who pays types the key. @param {Payer} it @param {string | null} forWhom */
const windowOf = (it, forWhom) => `npm run ask-person -- "<why, in your person's language>" --secret ${it.env}${forWhom ? ` --for ${forWhom}` : ''}${it.keys ? ` --where ${it.keys}` : ''}`

/**
 * The key with which this asker's request is paid, or the refusal that stands instead.
 * @param {string} who @param {Payer} it @param {{ env?: NodeJS.ProcessEnv, appOf?: (id: string) => Promise<string | null> }} [o] @returns {Promise<Key>}
 */
export async function keyOf(who, it, { env = process.env, appOf = (id) => callerApp(id, env) } = {}) {
  if (it.payer === 'nobody') return { ok: true, key: null, payer: 'nobody' }
  const service = it.service ?? it.env, me = selfId(env)
  /** @returns {Key} */
  const owner = () => {
    const key = ownerSecret(it.env, env)
    return key ? { ok: true, key, payer: 'owner' } : { ok: false, code: 'no_key', whose: 'architect', why: `the owner of this element pays for ${service} and has not given the key yet`, window: windowOf(it, null) }
  }
  if (who === 'node') return owner()
  if (it.payer === 'caller') {
    const own = callerSecret(it.env, who, env)
    if (own) return { ok: true, key: own, payer: 'asker' }
    if (it.fallback === 'owner-for-project' && (await appOf(who)) === 'project') return owner()
    return { ok: false, code: 'no_key', whose: 'asker', why: `“${who}” pays for ${service} with its own key and has not given one yet`, window: windowOf(it, me) }
  }
  if ((await appOf(who)) === 'project') return owner()
  return { ok: false, code: 'not_allowed', whose: 'architect', why: `the owner of this element pays for ${service} for the elements of the project alone, and “${who}” is not known as one` }
}
