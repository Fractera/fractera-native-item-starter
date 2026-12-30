// Samples of whose key pays, of what a service's status means and of the sheet's check: `node lib/requests/keys.test.mjs`; exit code 1 on any miss.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { callerName, keyOf } from './keys.mjs'
import { askService, serviceRefusal } from './service.mjs'
import { filled, strangeWords, wrongOf } from './schema.mjs'

const root = mkdtempSync(join(tmpdir(), 'keys-test-')), data = join(root, 'exa'), folder = join(root, 'element')
after(() => rmSync(root, { recursive: true, force: true }))
mkdirSync(join(data, 'callers', 'hq'), { recursive: true })
mkdirSync(folder)
writeFileSync(join(data, 'callers', 'hq', 'secrets.env'), 'EXA_API_KEY="hq-key"\n')
writeFileSync(join(folder, '.env.local'), 'EXA_API_KEY=owner-key\n')
const env = /** @type {any} */ ({ SERVICE_DATA_DIR: data, ELEMENT_DIR: folder }), poor = /** @type {any} */ ({ SERVICE_DATA_DIR: data })
const exa = { env: 'EXA_API_KEY', service: 'Exa', payer: /** @type {'caller'} */ ('caller'), keys: 'https://dashboard.exa.ai/api-keys' }
const appOf = async (id) => ({ hq: 'project', studio: 'project', shop: 'own' })[id] ?? null

test('the asker pays with its own key; without one it is told which window opens the door', async () => {
  assert.deepEqual(await keyOf('hq', exa, { env, appOf }), { ok: true, key: 'hq-key', payer: 'asker' })
  const no = /** @type {any} */ (await keyOf('studio', exa, { env, appOf }))
  assert.deepEqual([no.ok, no.code, no.whose], [false, 'no_key', 'asker'])
  assert.equal(no.window, 'npm run ask-person -- "<why, in your person\'s language>" --secret EXA_API_KEY --for exa --where https://dashboard.exa.ai/api-keys')
})

test('the owner pays for the elements of the project alone, and only where the sheet says so', async () => {
  const fallback = { ...exa, fallback: 'owner-for-project' }, owner = { ...exa, payer: /** @type {'owner'} */ ('owner') }
  assert.deepEqual([(await keyOf('studio', fallback, { env, appOf })).payer, (await keyOf('hq', fallback, { env, appOf })).payer], ['owner', 'asker'])
  assert.equal(/** @type {any} */ (await keyOf('shop', fallback, { env, appOf })).code, 'no_key', 'an app of its own never runs on the owner\'s money')
  assert.deepEqual([(await keyOf('studio', owner, { env, appOf })).payer, /** @type {any} */ (await keyOf('shop', owner, { env, appOf })).code, /** @type {any} */ (await keyOf('unknown', owner, { env, appOf })).code], ['owner', 'not_allowed', 'not_allowed'])
  const none = /** @type {any} */ (await keyOf('studio', owner, { env: poor, appOf }))
  assert.deepEqual([none.code, none.whose, none.window.includes('--for')], ['no_key', 'architect', false])
  assert.deepEqual([(await keyOf('node', exa, { env, appOf })).payer, (await keyOf('anybody', { payer: 'nobody' }, { env, appOf })).payer], ['owner', 'nobody'])
})

test('a name comes from the key alone', () => {
  assert.deepEqual([callerName({ kind: 'node' }), callerName({ kind: 'element', id: 'hq' }), callerName({ kind: 'element', id: '../hq' }), callerName(null)], ['node', 'hq', null, null])
})

test('what the services of the world say, in our words', () => {
  const said = (status, body, again) => { const r = serviceRefusal(status, typeof body === 'string' ? body : JSON.stringify(body), 'S', again); return [r.code, r.more.retryAfter] }
  assert.deepEqual(said(429, { error: { message: 'You exceeded your current quota, please check your plan and billing details.', code: 'insufficient_quota' } }), ['no_money', undefined])
  assert.deepEqual(said(400, { error: { message: 'Your credit balance is too low to access the API' } }), ['no_money', undefined])
  assert.deepEqual(said(402, 'Payment Required'), ['no_money', undefined])
  assert.deepEqual(said(401, { error: { message: 'Incorrect API key provided' } }), ['key_refused', undefined])
  assert.deepEqual(said(403, { error: { message: 'insufficient permissions' } }), ['key_refused', undefined])
  assert.deepEqual(said(429, { error: { message: 'Rate limit reached' } }, '7'), ['service_refused', 7])
  assert.deepEqual(said(503, 'load balancer: no healthy upstream'), ['service_refused', 60])
  assert.deepEqual(said(400, { error: { message: 'the load balancer refused it' } }), ['service_refused', undefined])
})

test('a service that hangs, refuses or is not there', async () => {
  const s = createServer((q, a) => { if (q.url === '/hang') return; a.statusCode = q.url === '/ok' ? 200 : 402; a.end('{"a":1}') })
  await new Promise((r) => s.listen(0, '127.0.0.1', () => r(undefined)))
  const url = `http://127.0.0.1:${/** @type {any} */ (s.address()).port}`, code = (path, ms = 5000) => askService('S', path.startsWith('http') ? path : url + path, {}, AbortSignal.timeout(ms)).then(() => 'ok', (e) => e.code)
  assert.deepEqual([await code('/ok'), await code('/poor'), await code('/hang', 60), await code('http://127.0.0.1:1/')], ['ok', 'no_money', 'service_silent', 'service_silent'])
  s.closeAllConnections()
  s.close()
})

test('the sheet: what is wrong is said by the place it is in; a default is filled; a word nobody checks is named', () => {
  const s = { type: 'object', required: ['parts'], properties: { parts: { type: 'array', minItems: 1, maxItems: 2, items: { type: 'object', required: ['text'], properties: { text: { type: 'string', minLength: 2 } } } }, size: { type: 'integer', minimum: 1, maximum: 9, default: 3 }, site: { type: 'string', pattern: '^https://' } } }
  assert.deepEqual(wrongOf(s, { parts: [{ text: 'ab' }], size: 2, site: 'https://a' }), [])
  assert.deepEqual(wrongOf(s, { parts: [{ text: 'a' }, {}, 3], size: 2.5, site: 'ftp' }), ['input.parts: at most 2 of them, 3 came', 'input.parts[0].text: at least 2 characters', 'input.parts[1].text is missing', 'input.parts[2]: an object is needed', 'input.size: an integer is needed', 'input.site: it must look like ^https://'])
  assert.deepEqual(filled(s, { parts: [] }), { parts: [], size: 3 })
  assert.deepEqual(strangeWords({ type: 'object', required: ['b'], properties: { a: { type: 'text', format: 'email' } } }), ['input.a: «format» is not checked by this element', 'input.a: «type» is one of string, number, integer, boolean, array, object', 'input.b is required and not described'])
})
