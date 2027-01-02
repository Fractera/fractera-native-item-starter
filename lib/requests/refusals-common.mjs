// THE COMMON PART OF THE DICTIONARY OF REFUSALS: the same words in every native element. It is read through refusals.mjs, which lays the element's own
// refusals beside it; this file alone is for whoever writes that joined list (`npm run own`).

/** @typedef {'asker' | 'architect' | 'service' | 'native' | 'nobody'} Whose */
/** @typedef {{ status: number, whose: Whose, taken: boolean, hand?: boolean, retryAfter?: number, means: string, todo: string }} Entry */

/** @type {Record<string, Entry>} */
export const COMMON = {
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
