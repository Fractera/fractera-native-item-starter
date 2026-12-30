// WHAT AN ASKER WANTS TO BE TOLD FIRST (core step 1038): a long work has ended, a tool has changed, an urgent letter has come.
// The asker says once which events it wants and at which door of its own; the element knocks there with the name of the event and a number, never with a word of what it is about: the asker comes and reads.
// An event nobody opened the door for stays in the asker's box and is read when it wakes: GET /api/callers/<who>/events?after=<id>.
// 🔒 One knock and no timer: whoever sleeps reads its box itself.
import { appendFileSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/** The events every native has. A tool adds its own in its sheet: “events”: [{ "name": "part-ready", "what": "…" }] is heard as `<group>/part-ready`. */
export const EVENTS = {
  'job.ended': 'a request you did not wait for has ended: look at its number',
  'contract.changed': 'this element has a new version: GET /api/contract/changes?since=<yours>',
}
/** The door every element of a node had for this before there was a choice. */
export const DOOR = '/api/job-done'
const DOOR_OK = /^\/api\/[a-z0-9][a-z0-9/-]{0,79}$/
const WHO = /^[a-z0-9][a-z0-9-]{0,39}$/
const BOX = 500

/** @param {{ dir: string, names: () => string[], tell: (who: string, door: string, body: any) => Promise<unknown>, now?: () => number, log?: (line: string) => void }} o */
export function createEvents({ dir, names, tell, now = Date.now, log = console.log }) {
  const HOME = join(dir, 'events'), cardOf = (who) => join(HOME, `${who}.json`), boxOf = (who) => join(HOME, `${who}.jsonl`)
  const put = (file, text) => { mkdirSync(HOME, { recursive: true }); const next = `${file}.${process.pid}.tmp`; writeFileSync(next, text); renameSync(next, file) }
  const box = (who) => { try { return readFileSync(boxOf(who), 'utf8').split('\n').flatMap((l) => { try { return l ? [JSON.parse(l)] : [] } catch { return [] } }) } catch { return [] } }
  const wanted = (who) => { try { return JSON.parse(readFileSync(cardOf(who), 'utf8')) } catch { return { want: ['job.ended'], door: DOOR } } }
  /** @type {Map<string, number>} */
  const lastId = new Map()

  return {
    wanted,
    /** @param {string} who @param {any} body @returns {{ wrong: string[] } | { want: string[], door: string }} */
    set(who, body) {
      const known = names(), wrong = []
      const want = Array.isArray(body?.want) ? [...new Set(body.want)] : null, door = body?.door ?? wanted(who).door
      if (!want) wrong.push('want: a list of events; an empty one — do not knock')
      const strange = (want ?? []).filter((e) => !known.includes(e))
      if (strange.length) wrong.push(`want: ${strange.join(', ')} — there is no such event; there are ${known.join(', ')}`)
      if (typeof door !== 'string' || !DOOR_OK.test(door)) wrong.push('door: a door of yours that takes POST, /api/job-done')
      if (wrong.length) return { wrong }
      const card = { want: /** @type {string[]} */ (want), door }
      put(cardOf(who), JSON.stringify(card))
      return card
    },
    /** @param {string} who @param {string} event @param {{ number?: string, note?: string }} [more] `note`: a word of the machine (“part 2 of 5”), never a person's */
    say(who, event, more = {}) {
      const { want, door } = wanted(who)
      if (!WHO.test(who) || !want.includes(event)) return false
      const kept = box(who), last = Math.max(lastId.get(who) ?? 0, kept.at(-1)?.id ?? 0), e = { id: Math.max(now(), last + 1), event, ...more }
      lastId.set(who, e.id)
      if (kept.length >= BOX) put(boxOf(who), `${[...kept.slice(-BOX / 2), e].map((x) => JSON.stringify(x)).join('\n')}\n`)
      else { mkdirSync(HOME, { recursive: true }); appendFileSync(boxOf(who), `${JSON.stringify(e)}\n`) }
      // `key` is how an element heard of a job before there were events: it is the same number
      tell(who, door, { ...e, ...(more.number ? { key: more.number } : {}) }).catch((x) => log(`[events] ${who} did not hear ${event}: ${String(x?.message ?? x).slice(0, 120)}; it stands in its box`))
      return true
    },
    /** What came after this one. @param {string} who @param {number} [after] */
    since: (who, after = 0) => box(who).filter((e) => e.id > after),
    /** Told to everybody who asked for it. @param {string} event @param {{ note?: string }} [more] */
    all(event, more = {}) {
      let cards = []
      try { cards = readdirSync(HOME) } catch { return 0 }
      return cards.filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).filter((who) => this.say(who, event, more)).length
    },
  }
}
