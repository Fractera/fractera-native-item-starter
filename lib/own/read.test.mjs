// The four places an element makes only when it needs them, read and written out: `node lib/own/read.test.mjs`.
import assert from 'node:assert/strict'
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { cardOf, mapOf, refusalsText } from '../../scripts/own.mjs'
import { COMMON } from '../requests/refusals-common.mjs'
import { REFUSALS } from '../requests/refusals.mjs'
import { readOwn, refusalsWrong } from './read.mjs'

const HOME = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), dirs = []
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
/** An element with nothing of its own but these files. */
const element = (files) => {
  const root = mkdtempSync(join(tmpdir(), 'own-read-'))
  dirs.push(root)
  for (const f of ['tools', 'engines']) { mkdirSync(join(root, 'own', f), { recursive: true }); writeFileSync(join(root, 'own', f, 'README.md'), '# here\n') }
  cpSync(join(HOME, 'own/versions'), join(root, 'own/versions'), { recursive: true })
  mkdirSync(join(root, 'app/api/callers'), { recursive: true })
  for (const [f, text] of Object.entries(files)) { mkdirSync(dirname(join(root, 'own', f)), { recursive: true }); writeFileSync(join(root, 'own', f), text) }
  return readOwn(root)
}
const box = { status: 409, whose: 'asker', taken: false, hand: true, means: 'The mailbox is not connected.', todo: 'Connect it.' }

test('an element with none of the four is whole', () => {
  const own = element({})
  assert.deepEqual([own.wrong, own.refusals, own.clock, own.addresses], [[], {}, false, []])
  assert.deepEqual(own.methods, {})
  assert.match(mapOf(own), /export const CLOCK = null\n/)
  assert.match(mapOf(own), /export const ADDRESSES = \{\n\}/)
})
test('the four places come into the static map, the list of refusals and the card', () => {
  const own = element({ 'refusals.json': JSON.stringify({ no_mailbox: box }), 'clock.mjs': 'export async function tick() {}\n', 'addresses/mail-find.mjs': "export const POST = { tool: 'mail/find' }\nexport const GET = POST\n", 'addresses/mail-find.test.mjs': '', 'addresses/README.md': '# addresses: the old doors\n' })
  assert.deepEqual([own.wrong, own.addresses, own.methods], [[], ['mail-find'], { 'mail-find': ['POST', 'GET'] }])
  const map = mapOf(own)
  for (const line of ["import * as clock from './clock.mjs'", "import * as address_mail$find from './addresses/mail-find.mjs'", 'export const CLOCK = clock', '  "mail-find": address_mail$find,']) assert.ok(map.includes(line), line)
  assert.match(refusalsText(own), /export const OWN_REFUSALS = \{\n {2}"no_mailbox"/)
  const card = { skills: [], capabilities: { extensions: [{ uri: 'https://fractera.ai/a2a/ext/node/v1', params: { doors: [] } }] } }
  const tool = { name: 'find', sheet: { what: 'finds', engines: [] }, examples: [{ when: 'x', ask: {} }] }
  const errors = cardOf(card, /** @type {any} */ ({ ...own, groups: [{ name: 'mail', what: 'mail', tools: [tool] }] })).capabilities.extensions[0].params.doors[0].errors
  assert.deepEqual([errors.no_mailbox, errors.no_money], [box.means, COMMON.no_money.means])
  const named = (own) => cardOf(card, /** @type {any} */ (own)).capabilities.extensions[0].params.doors.filter((d) => d.skill.startsWith('address:')).map((d) => `${d.method} ${d.path}`)
  assert.deepEqual([named(own), named(own), card.skills.length], [['POST /api/mail-find', 'GET /api/mail-find'], ['POST /api/mail-find', 'GET /api/mail-find'], 1], 'an address stands in the card once, however often it is written')
  assert.deepEqual([named({ ...own, addresses: [] }), card.skills], [[], []], 'an address that is gone leaves the card')
})
test('a refusal that is not whole, or takes a common name, is said in words', () => {
  assert.deepEqual(refusalsWrong({ no_mailbox: box }), [])
  assert.match(refusalsWrong({ no_money: box })[0], /a refusal of every native element/)
  for (const [k, v] of Object.entries({ status: 200, whose: 'nobody', taken: 'no', means: '', todo: ' ', hand: 1, retryAfter: 0 })) assert.match(refusalsWrong({ no_mailbox: { ...box, [k]: v } }).join(), new RegExp(`“no_mailbox”: “${k}” is `), k)
  assert.match(refusalsWrong({ 'No-Box': { ...box, color: 1 } }).join(), /small latin words.*“color” is not known/)
  assert.equal(refusalsWrong([]).length, 1)
})
test('a clock without tick, an address without a method or in the place of a common door is refused', () => {
  const { wrong } = element({ 'clock.mjs': 'export const go = 1\n', 'addresses/callers.mjs': 'export const POST = {}\n', 'addresses/old.mjs': 'export default {}\n' })
  assert.equal(wrong.length, 4, 'and the page of the folder is missing')
  for (const w of [/clock\.mjs: it gives out `tick`/, /\/api\/callers is a door of every native/, /addresses\/old\.mjs: it gives out a method/]) assert.match(wrong.join('\n'), w)
})
test('the common words are never said anew by an element', () => { for (const code of Object.keys(COMMON)) assert.equal(REFUSALS[code], COMMON[code]) })
