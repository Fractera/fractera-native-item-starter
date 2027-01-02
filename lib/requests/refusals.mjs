// THE ONE DICTIONARY OF REFUSALS. Every native element of a node says “no” in the same words: whoever has learnt one native has learnt them all.
// A refusal answers four questions: what happened (`code`, `why`), whose care it is (`whose`), what to do (`todo`), when to come again (`retryAfter`, in seconds).
//   taken: false  the work had not begun and nothing was paid: the number is still free, the mended request may go under the same one
//   taken: true   the work had begun: the number is spent, a new attempt takes a new number
//   hand: true    a person has to act or it will be refused again: the Pult shows it under “needs a hand”
// The words every native shares stand in refusals-common.mjs. What only this element can refuse stands in own/refusals.json: `npm run own` writes it into
// own/refusals.mjs, and here the two become one list. A common code is never said anew there.
// 🔒 Everybody reads this list and no other: the doors, the journal, GET /api/contract, the card and the page “Refusals” of the site.
import { OWN_REFUSALS } from '../../own/refusals.mjs'
import { COMMON } from './refusals-common.mjs'

/** @typedef {import('./refusals-common.mjs').Whose} Whose */
/** @typedef {import('./refusals-common.mjs').Entry} Entry */
/** @typedef {{ code: string, whose: Whose, why: string, todo: string, retryAfter?: number, window?: string }} RefusalBody */

/** @type {Record<string, Entry>} */
export const REFUSALS = { ...OWN_REFUSALS, ...COMMON }

/**
 * The words of a refusal, ready for an answer. `whose` may differ from the one in the table: an empty account is the care of whoever pays from it.
 * @param {string} code
 * @param {{ why?: string, whose?: Whose, retryAfter?: number, window?: string }} [more]
 * @returns {RefusalBody}
 */
export function refusal(code, { why, whose, retryAfter, window } = {}) {
  const it = REFUSALS[code] ?? REFUSALS.broken, wait = retryAfter ?? it.retryAfter
  return {
    code: REFUSALS[code] ? code : 'broken',
    whose: whose ?? it.whose,
    why: String(why || it.means).slice(0, 600),
    todo: it.todo,
    ...(wait ? { retryAfter: wait } : {}),
    ...(window ? { window } : {}),
  }
}

/** Thrown by a tool or an engine: `throw new Refusal('no_money', { why: 'the account of the service is empty' })`. */
export class Refusal extends Error {
  /** @param {string} code @param {{ why?: string, whose?: Whose, retryAfter?: number, window?: string }} [more] */
  constructor(code, more = {}) {
    super(more.why ?? REFUSALS[code]?.means ?? code)
    this.name = 'Refusal'
    this.code = code
    this.more = more
  }
}

/** Whatever fell, in the words of the dictionary: a refusal stays itself, everything else is ours to mend. @param {any} e @returns {RefusalBody} */
export const refusalOf = (e) => (e instanceof Refusal || (e?.name === 'Refusal' && REFUSALS[e.code]) ? refusal(e.code, e.more) : refusal('broken', { why: String(e?.message ?? e) }))
