// A new tool and a new engine work at once: they are written into a copy of own/ and tried by the whole road of a request, against a service of this very file.
import assert from 'node:assert/strict'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { MADE_OF, readOwn } from '../lib/own/read.mjs'
import { newEngine, newTool } from './own-add.mjs'
import { tryTool } from './tool-try.mjs'

const HOME = join(dirname(fileURLToPath(import.meta.url)), '..'), DAY = '2026-12-30'
const root = mkdtempSync(join(tmpdir(), 'own-add-'))
/** The element of this test has its own tool and engine, whatever the real one is made of. */
const BORN = /[\\/]own[\\/](?:tools|engines|skills)[\\/][^\\/.]+$/
cpSync(join(HOME, 'own'), join(root, 'own'), { recursive: true, filter: (f) => !BORN.test(f) })
symlinkSync(join(HOME, 'lib'), join(root, 'lib'), 'junction')
const put = ({ files }) => { for (const [f, body] of Object.entries(files)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), body) } }
const text = (f) => readFileSync(join(root, f), 'utf8')
put(newEngine(root, ['writer', 'Writer', '--what', 'writes a text', '--payer', 'nobody'], DAY))
put(newTool(root, ['texts', 'post', 'writes a post from a few facts', '--group', 'Short texts'], DAY))
const free = async () => ({ ok: true, key: 'a-key', payer: 'owner' })

/** The service: it answers as the text of the request tells it to. */
const asked = /** @type {any[]} */ ([])
const service = createServer((req, res) => {
  let body = ''
  req.on('data', (b) => { body += b })
  req.on('end', () => {
    const ask = JSON.parse(body), say = (status, x) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(x)) }
    asked.push({ ask, key: req.headers.authorization })
    if (ask.text === 'silent') return
    if (/^\d{3}$/.test(ask.text)) return say(Number(ask.text), { error: { message: `the service said ${ask.text}` } })
    say(200, { found: ask.text.length })
  })
})
await new Promise((ok) => service.listen(0, '127.0.0.1', () => ok(undefined)))
after(() => { service.closeAllConnections(); service.close() })

test('a new tool of a group that is there gives back its text at once', async () => {
  put(newTool(root, ['texts', 'letter', 'writes a letter from a few facts'], DAY))
  assert.deepEqual(readOwn(root).wrong, [])
  assert.match(text('own/tools/texts/README.md'), /- \[`letter`\]\(letter\/README\.md\): writes a letter from a few facts\.\n$/)
  const { status, body } = await tryTool(root, 'texts/letter')
  assert.equal(status, 200)
  assert.deepEqual(body.answer, { text: 'Good morning' })
})

test('the files the two commands write are the files the reader names', () => {
  const inside = (files, dir) => Object.keys(files).filter((f) => f.startsWith(`${dir}/`) && !f.slice(dir.length + 1).includes('/')).map((f) => f.slice(dir.length + 1)).sort()
  const { files } = newTool(root, ['plans', 'plan', 'draws the plan of a house', '--group', 'Plans of a house'], DAY)
  assert.deepEqual(inside(files, 'own/tools/plans'), [...MADE_OF.group].sort())
  assert.deepEqual(inside(files, 'own/tools/plans/plan'), [...MADE_OF.tool].sort())
  assert.deepEqual(inside(newEngine(root, ['drawer', 'Drawer', '--what', 'draws a plan', '--payer', 'nobody'], DAY).files, 'own/engines/drawer'), [...MADE_OF.engine].sort())
})

test('a new group says what it is for', () => {
  assert.throws(() => newTool(root, ['maps', 'route', 'draws a road between two places'], DAY), /the group “maps” is new/)
  put(newTool(root, ['maps', 'route', 'draws a road between two places', '--group', 'Maps and the roads on them'], DAY))
  assert.deepEqual(readOwn(root).wrong, [])
  assert.match(text('own/tools/maps/README.md'), /^# maps\n\nMaps and the roads on them\.\n\n- \[`route`\]/)
})

test('what is taken, misspelt or not in English is refused, and nothing is written', () => {
  for (const [args, why] of /** @type {[string[], RegExp][]} */ ([
    [['texts', 'post', 'writes a post again'], /is there already/], [['texts', 'Letter', 'writes a letter again'], /small latin letters/], [['texts', 'note', 'note'], /in one sentence/],
    [['texts', 'note', 'пишет короткую заметку'], /in English/], [['texts', 'note', 'writes a short note', '--engine', 'nobody-knows'], /there is no engine/],
  ])) assert.throws(() => newTool(root, args, DAY), why)
  assert.equal(existsSync(join(root, 'own/tools/texts/note')), false)
  assert.throws(() => newEngine(root, ['writer', 'Writer', '--what', 'writes a text', '--payer', 'nobody'], DAY), /is there already/)
  assert.throws(() => newEngine(root, ['exa', 'Exa', '--what', 'searches the web'], DAY), /--url/)
  assert.throws(() => newEngine(root, ['exa', 'Exa', '--what', 'searches the web', '--url', 'https://api.exa.ai/search'], DAY), /--price/)
})

test('a new engine asks its service, and every “no” of the service is a word of the dictionary', async () => {
  put(newEngine(root, ['counter', 'Counter', '--what', 'counts the letters of a text', '--url', 'https://counter.example/v1', '--price', '0.002', '--keys', 'https://counter.example/keys'], DAY))
  const sheet = JSON.parse(text('own/engines/counter/engine.json'))
  assert.deepEqual([sheet.env, sheet.payer, sheet.price], ['COUNTER_API_KEY', 'caller', { micros: 2000, per: 'call' }])
  writeFileSync(join(root, 'own/engines/counter/call.mjs'), text('own/engines/counter/call.mjs').replace('https://counter.example/v1', `http://127.0.0.1:${/** @type {any} */ (service.address()).port}/v1`))
  writeFileSync(join(root, 'own/engines/counter/engine.json'), JSON.stringify({ ...sheet, limit: 1 }))
  put(newTool(root, ['texts', 'length', 'says how long a text is', '--engine', 'counter'], DAY))
  assert.deepEqual(readOwn(root).wrong, ['own/tools/texts/length/examples.json: example 1 has no answer yet: npm run tool:try -- texts/length 1 --write'])

  const paid = /** @type {any[]} */ ([]), example = 'own/tools/texts/length/examples.json'
  const ask = async (words, key = free) => { writeFileSync(join(root, example), JSON.stringify([{ when: 'x', ask: { input: { text: words } } }])); return (await tryTool(root, 'texts/length', { key, paid: (l) => paid.push(l) })).body }
  const good = await ask('Fishing')
  assert.deepEqual([good.answer, good.cost], [{ result: { found: 7 } }, { micros: 2000, payer: 'owner' }])
  assert.deepEqual(asked.at(-1), { ask: { text: 'Fishing' }, key: 'Bearer a-key' })
  assert.equal(paid.length, 1)
  for (const [words, code] of [['401', 'key_refused'], ['402', 'no_money'], ['429', 'service_refused'], ['500', 'service_refused'], ['silent', 'service_silent']]) assert.equal((await ask(words)).refusal.code, code)
  assert.equal((await ask('x', async () => ({ ok: false, code: 'no_key', whose: 'architect', why: 'no key', window: 'w' }))).refusal.code, 'no_key')
})
