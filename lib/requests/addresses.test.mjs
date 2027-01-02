// An old address goes the road of a tool: `node lib/requests/addresses.test.mjs`.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { knock } from './addresses.mjs'
import { Refusal } from './refusals.mjs'
import { createRequests } from './requests.mjs'

const dir = mkdtempSync(join(tmpdir(), 'addresses-test-'))
after(() => rmSync(dir, { recursive: true, force: true }))
const input = { type: 'object', required: ['text'], properties: { text: { type: 'string', maxLength: 20 } } }
const requests = createRequests({
  dir, self: 'me', engines: {}, log: () => {}, keyOf: async () => ({ ok: true, key: null, payer: 'nobody' }),
  groups: { letters: { what: 'letters', tools: { find: { examples: [], sheet: { name: 'find', what: 'finds', version: '1.0.0', changed: '2027-01-02', engines: [], input, answer: 'who asked and what', wait: 5, needs: ['who'] }, run: async ({ input: i, who }) => ({ found: i.text, by: who }) } } } },
})
const addresses = {
  'mail-find': {
    POST: { tool: 'letters/find', ask: ({ body }) => ({ number: body?.key, input: { text: body?.words } }), answer: ({ status, body }) => (body.ok ? { status, body: { ok: true, ...body.answer } } : { status: 400, body: { error: body.refusal.code, reason: body.refusal.why } }) },
    GET: { tool: 'letters/find' },
  },
  both: { POST: {
    tool: 'letters/find', ask: ({ body, who }) => ({ input: { text: `for ${who}` } }),
    answer: async ({ body }, said, ask) => {
      const more = await ask('letters/find', { number: said.body.key, input: { text: 'the second' } })
      return { status: 200, body: { asker: said.who, first: body.answer, second: more.body.answer, looked: (await ask('look', said.body.key)).body.answer.found, none: (await ask('stop', 'none')).status } }
    },
  } },
  jobs: { POST: { tool: ({ body }) => `letters/${body.tool}`, ask: ({ body }) => ({ input: body.input }) }, GET: { tool: 'look', ask: ({ path }) => path[0] }, DELETE: { tool: 'stop', ask: ({ path }) => path[0] }, PUT: { tool: 'letters/find', ask: () => { throw new Refusal('not_allowed') } }, PATCH: { tool: 'letters/find', ask: () => { throw new Error('a hole') } } },
}
const at = (name, method, said = {}, who = 'hq') => knock(addresses, requests, { name, method, who, said: { query: {}, body: null, path: [], ...said } })

test('the old body goes to the tool, the answer leaves in its old form, and the asker is the one of the key', async () => {
  assert.deepEqual(await at('mail-find', 'POST', { body: { key: 'k-1', words: 'hello', who: 'somebody-else' } }), { status: 200, body: { ok: true, found: 'hello', by: 'hq' } })
  assert.deepEqual((await at('mail-find', 'GET', { query: { text: 'from the address' } }, 'studio')).body.answer, { found: 'from the address', by: 'studio' })
  assert.deepEqual(requests.journal.lines(0, Date.now() + 1e6, 'hq').map((l) => [l.tool, l.number, l.end]), [['find', 'k-1', 'ok']], 'it stands in the journal like any other request')
})
test('a refusal of the road reaches the old form too', async () => {
  const r = await at('mail-find', 'POST', { body: {} })
  assert.deepEqual([r.status, r.body.error], [400, 'bad_request'])
})
test('one address for many tools, a long work looked at and stopped by its number, the work of another asker is not seen', async () => {
  assert.equal((await at('jobs', 'POST', { body: { tool: 'find', input: { text: 'a' } } })).body.answer.found, 'a')
  assert.equal((await at('jobs', 'GET', { path: ['k-1'] })).body.answer.found, 'hello')
  assert.equal((await at('jobs', 'GET', { path: ['k-1'] }, 'studio')).body.refusal.code, 'no_number')
  assert.equal((await at('jobs', 'DELETE', { path: ['none'] })).status, 404)
})
test('an old answer made of two requests: both are of the one whose key came, and each has its line in the journal', async () => {
  const before = requests.journal.lines(0, Date.now() + 1e6, 'studio').length
  assert.deepEqual((await at('both', 'POST', { body: { key: 'two', who: 'somebody-else' }, who: 'somebody-else' }, 'studio')).body, {
    asker: 'studio', first: { found: 'for studio', by: 'studio' }, second: { found: 'the second', by: 'studio' }, looked: 'the second', none: 404,
  })
  assert.equal(requests.journal.lines(0, Date.now() + 1e6, 'studio').length, before + 2)
  assert.equal((await at('jobs', 'GET', { path: ['two'] }, 'hq')).body.refusal.code, 'no_number', 'another asker does not see it')
})
test('no such address, no such method, a refusal and a fall of the old form itself', async () => {
  for (const name of ['nothing', 'constructor']) assert.deepEqual([(await at(name, 'GET')).status, (await at(name, 'GET')).body.refusal.code], [404, 'no_tool'])
  assert.match((await at('mail-find', 'DELETE')).body.refusal.why, /it answers POST, GET/)
  assert.deepEqual([(await at('jobs', 'PUT')).status, (await at('jobs', 'PATCH')).status, (await at('jobs', 'PATCH')).body.refusal.code], [403, 500, 'broken'])
})
