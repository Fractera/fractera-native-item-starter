// THE ONE DICTIONARY OF REFUSALS. Every native element of a node says “no” in the same words: whoever has learnt one native has learnt them all.
// A refusal answers four questions: what happened (`code`, `why`), whose care it is (`whose`), what to do (`todo`), when to come again (`retryAfter`, in seconds).
//   taken: false  the work had not begun and nothing was paid: the number is still free, the mended request may go under the same one
//   taken: true   the work had begun: the number is spent, a new attempt takes a new number
//   hand: true    a person has to act or it will be refused again: the Pult shows it under “needs a hand”
// 🔒 A new code is added in this table and nowhere else: the page “Refusals” of the site and GET /api/contract are built from it.

/** @typedef {'asker' | 'architect' | 'service' | 'native' | 'nobody'} Whose */
/** @typedef {{ status: number, whose: Whose, taken: boolean, hand?: boolean, retryAfter?: number, means: string, todo: string }} Entry */
/** @typedef {{ code: string, whose: Whose, why: string, todo: string, retryAfter?: number, window?: string }} RefusalBody */

/** @type {Record<string, Entry>} */
export const REFUSALS = {
  bad_key: { status: 401, whose: 'asker', taken: false, means: 'No key of this node came with the request.', todo: 'Send your own key in the header X-Node-Key.' },
  not_yours: { status: 403, whose: 'asker', taken: false, means: 'The address names somebody else.', todo: 'Put your own id into the address: the key says who you are.' },
  no_tool: { status: 404, whose: 'asker', taken: false, means: 'There is no such group or tool here.', todo: 'Read GET /api/contract: it lists every tool of this element.' },
  bad_request: { status: 422, whose: 'asker', taken: false, means: 'The request does not fit the sheet of the tool.', todo: 'Fix what “why” names and send it again.' },
  too_big: { status: 413, whose: 'asker', taken: false, means: 'The request is larger than the tool takes.', todo: 'Send less at once, or in parts.' },
  no_zone: { status: 422, whose: 'asker', taken: false, means: 'The tool counts days or hours and nobody said whose.', todo: 'Send the time zone of your person in “tz”, for example Europe/Madrid.' },
  other_input: { status: 409, whose: 'asker', taken: false, means: 'This number already belongs to a request with another input.', todo: 'Nothing was begun. Take a new number.' },
  answer_gone: { status: 410, whose: 'asker', taken: false, means: 'This number was answered before and its words are erased by now.', todo: 'Nothing was done or paid again. Send a new request with a new number.' },
  no_number: { status: 404, whose: 'asker', taken: false, means: 'You have no request with this number.', todo: 'Look into your history: GET /api/callers/<you>/history.' },
  no_key: { status: 412, whose: 'asker', taken: false, hand: true, means: 'The service behind the tool wants a key and nobody has given one yet.', todo: 'Whoever pays types the key once, in the window that “window” names. Then send the same request again.' },
  not_allowed: { status: 403, whose: 'architect', taken: false, hand: true, means: 'This element does not do this for you.', todo: 'Ask the architect of the node.' },
  busy: { status: 429, whose: 'native', taken: false, retryAfter: 60, means: 'Too many requests wait for this tool already.', todo: 'Send the same request again after “retryAfter” seconds, with the same number.' },
  key_refused: { status: 412, whose: 'asker', taken: true, hand: true, means: 'The service did not take the key.', todo: 'Get a new key from the service and type it in the window that “window” names. Then send a new request with a new number.' },
  no_money: { status: 402, whose: 'asker', taken: true, hand: true, means: 'There is no money on the account that pays the service.', todo: 'Put money on that account, then send a new request with a new number.' },
  service_silent: { status: 504, whose: 'service', taken: true, retryAfter: 60, means: 'The outside service did not answer in time.', todo: 'Send a new request with a new number in a minute.' },
  service_refused: { status: 502, whose: 'service', taken: true, means: 'The outside service answered with a refusal.', todo: 'Read “why”: change the request, or send a new one later with a new number.' },
  broken: { status: 500, whose: 'native', taken: true, means: 'The tool itself failed.', todo: 'Tell the agent of this element: the number leads it to the place.' },
  stopped: { status: 409, whose: 'asker', taken: true, means: 'You stopped this request yourself.', todo: 'Nothing.' },
  closed: { status: 403, whose: 'nobody', taken: false, means: 'This branch is closed: the element works for the apps of its own node.', todo: 'Nothing.' },
}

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
