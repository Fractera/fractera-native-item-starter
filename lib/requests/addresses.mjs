// AN ADDRESS THAT SOMEBODY KNEW BEFORE THE TOOLS. An element that had its own doors before it became a native one keeps them: own/addresses/<name>.mjs answers at
// /api/<name>, and the work is done by a tool, by the same road as every other request: the sheet, the key, the journal, the refusals.
//   export const POST = {
//     tool: 'mail/find',                       or (said) => 'mail/find', when the old body names the work;  'look' and 'stop': an old door to a long work
//     ask: (said) => ({ input: said.body }),   the old body in the words of the envelope;  for look and stop: the number of the request
//     answer: ({ status, body }) => ({ status, body: body.answer }),   the answer in its old form; left out: the answer as it is
//   }
// `said` is { query, body, path, who }: path is what stands after the name. 🔒 `who` is the one whose key came: an old body never says who asks.
// One old answer may need more than one tool: `answer: async (out, said, ask) => …`, where `await ask('mail/state', { input })` is one more request of the
// same asker, by the same road, with its own line in the journal; `ask('look', number)` and `ask('stop', number)` go to a long work.
import { refusal, refusalOf, REFUSALS } from './refusals.mjs'

/** @typedef {{ query: Record<string, string>, body: any, path: string[], who?: string }} Said */
/** @typedef {{ status: number, body: any }} Out */
/** @typedef {{ ask: (who: string, group: string, tool: string, body: any) => Promise<Out>, look: (who: string, number: string) => Out, stop: (who: string, number: string) => Out }} Requests */

const refused = (code, why) => ({ status: REFUSALS[code].status, body: { ok: false, refusal: refusal(code, { why }) } })

/**
 * @param {Record<string, any>} addresses own/addresses, by their names @param {Requests} requests
 * @param {{ name: string, method: string, who: string, said: Said }} o @returns {Promise<Out>}
 */
export async function knock(addresses, requests, { name, method, who, said: heard }) {
  const said = { ...heard, who }
  const ask = (/** @type {string} */ full, /** @type {any} */ body) => {
    const [group, tool = ''] = String(full ?? '').split('/')
    return full === 'look' || full === 'stop' ? requests[full](who, String(body)) : requests.ask(who, group, tool, body)
  }
  const at = Object.hasOwn(addresses, name) ? addresses[name] : null, door = at && Object.hasOwn(at, method) ? at[method] : null
  if (!at) return refused('no_tool', `there is no address /api/${name.slice(0, 40)} here`)
  if (!door) return refused('no_tool', `/api/${name} does not answer ${method}: it answers ${Object.keys(at).filter((k) => /^[A-Z]+$/.test(k)).join(', ')}`)
  try {
    const full = typeof door.tool === 'function' ? door.tool(said) : door.tool, body = door.ask ? await door.ask(said) : { input: { ...said.query, ...said.body } }
    const out = await ask(full, body)
    return door.answer ? await door.answer(out, said, async (/** @type {string} */ next, /** @type {any} */ b) => ask(next, b)) : out
  } catch (e) {
    const r = refusalOf(e)
    return { status: REFUSALS[r.code].status, body: { ok: false, refusal: r } }
  }
}
