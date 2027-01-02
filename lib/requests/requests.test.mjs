// Samples of one request from the door to the journal: `node lib/requests/requests.test.mjs`; exit code 1 on any miss.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { appendFileSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { REFUSALS, Refusal } from './refusals.mjs'
import { createRequests } from './requests.mjs'

const dirs = [], dirOf = () => { const d = mkdtempSync(join(tmpdir(), 'requests-test-')); dirs.push(d); return d }
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
const until = async (what) => { for (let i = 0; i < 500; i++) { if (what()) return; await new Promise((r) => setTimeout(r, 10)) } throw new Error('it never came') }
const text = { type: 'object', required: ['text'], properties: { text: { type: 'string', maxLength: 60 }, tone: { type: 'string', enum: ['calm', 'loud'], default: 'calm' } } }
const sheet = (name, more = {}) => ({ name, what: name, version: '1.0.0', changed: '2026-12-30', engines: [], input: text, answer: 'words', wait: 5, ...more })
/** A native of one group and one tool. */
const native = (tool, more = {}) => {
  const heard = []
  const { sheet: s, engines = {}, ...rest } = tool
  const r = createRequests({ dir: more.dir ?? dirOf(), self: 'me', groups: { words: { what: 'words', tools: { say: { examples: [], ...rest, sheet: sheet('say', s) } } } }, engines, keyOf: async () => ({ ok: true, key: 'k', payer: 'asker' }), tell: async (...a) => { heard.push(a) }, log: () => {}, ...more })
  return Object.assign(r, { heard, say: (body, who = 'hq') => r.ask(who, 'words', 'say', body) })
}
const linesOf = (n, who) => n.journal.lines(0, Date.now() + 1e9, who)

test('one number is one request: the work is done once, the repeat gets the same answer, another input is refused, another asker has its own', async () => {
  let done = 0
  const n = native({ run: async ({ input }) => { done += 1; return { said: input.text } } }), body = { number: 'k9-1', order: '214', input: { text: 'hello' } }
  const first = await n.say(body), again = await n.say({ ...body, input: { tone: 'calm', text: 'hello' } })
  assert.deepEqual([first.status, first.body.ok, first.body.state, first.body.answer, first.body.number, first.body.version, first.body.cost], [200, true, 'done', { said: 'hello' }, 'k9-1', '1.0.0', { micros: 0, payer: 'nobody' }])
  assert.deepEqual([again.body.answer, done], [{ said: 'hello' }, 1], 'the order of the fields and a default written out are no difference')
  const other = await n.say({ ...body, input: { text: 'bye' } })
  assert.deepEqual([other.status, other.body.refusal.code, done], [409, 'other_input', 1])
  assert.equal((await n.say({ ...body, input: { text: 'bye' } }, 'studio')).body.answer.said, 'bye')
  assert.deepEqual([n.look('other', 'k9-1').status, n.stop('other', 'k9-1').status, n.look('hq', '../k9-1').status, n.look('hq', 'k9-1').body.answer.said], [404, 404, 404, 'hello'])
  assert.deepEqual(linesOf(n).map((l) => [l.who, l.end, l.order, l.number]), [['hq', 'ok', '214', 'k9-1'], ['studio', 'ok', '214', 'k9-1']], 'a repeat is not counted twice; a refused repeat is not a request')
})

test('two requests at once under one number are one', async () => {
  let done = 0
  const n = native({ run: async () => { done += 1; await new Promise((r) => setTimeout(r, 40)); return done } })
  const both = await Promise.all([1, 2].map(() => n.say({ number: 'x', input: { text: 'a' } })))
  assert.deepEqual([both.map((b) => b.body.answer), done, linesOf(n).length], [[1, 1], 1, 1])
})

test('a refusal before the work takes no number and leaves a line; everything that is wrong is said at once', async () => {
  const n = native({ sheet: { needs: ['tz'] }, run: async () => 'ok' })
  const code = async (body, who) => { const r = await n.say(body, who); return [r.status, r.body.refusal?.code] }
  assert.deepEqual(await code(null), [422, 'bad_request'])
  assert.deepEqual(await code({ text: 'flat' }), [422, 'bad_request'])
  const many = await n.say({ number: 'a', input: { tone: 'angry', size: 1 }, tz: 'Mars/Base' })
  assert.match(many.body.refusal.why, /tz: a time zone/)
  const more = (await n.say({ number: 'a', tz: 'Asia/Vladivostok', input: { tone: 'angry', size: 1 } })).body.refusal.why
  for (const w of [/input\.text is missing/, /input\.tone: one of calm, loud/, /input\.size is not known here/]) assert.match(more, w)
  assert.deepEqual(await code({ number: 'a', input: { text: 'x'.repeat(70_000) } }), [413, 'too_big'])
  assert.deepEqual(await code({ number: 'a', input: { text: 'x' } }), [422, 'no_zone'])
  assert.deepEqual(await code({ number: '../a', input: { text: 'x' } }), [422, 'bad_request'])
  assert.deepEqual([(await n.ask('hq', 'words', 'sing', {})).body.refusal.code, (await n.ask('hq', 'constructor', 'say', {})).body.refusal.code], ['no_tool', 'no_tool'])
  assert.equal((await n.say({ number: 'a', input: { text: 'x' }, tz: 'Asia/Vladivostok' })).body.ok, true, 'the number was still free')
  assert.deepEqual(linesOf(n).map((l) => l.end), ['bad_request', 'bad_request', 'bad_request', 'bad_request', 'too_big', 'no_zone', 'bad_request', 'no_tool', 'no_tool', 'ok'])
  assert.equal(linesOf(n).filter((l) => l.number).length, 1)
})

test('every refusal of a service comes in the words of the dictionary, names whose care it is and what it cost', async () => {
  const falls = { no_money: new Refusal('no_money'), key_refused: new Refusal('key_refused'), service_silent: new Refusal('service_silent'), service_refused: new Refusal('service_refused', { why: 'not that word' }), broken: new Error('a hole in the code') }
  const paid = [], n = native({ sheet: { engines: ['voice'] }, engines: { voice: { sheet: { service: 'Voice', model: 'v-1', payer: 'caller', price: { micros: 100, per: 'call' } }, call: async ({ ask, key, model }) => { if (falls[ask]) throw falls[ask]; return { answer: `${ask} by ${model} with ${key}` } } } }, run: async ({ input, engine }) => { await engine('first'); return engine(input.text) } }, { ledger: (l) => paid.push(l) })
  for (const code of Object.keys(falls)) {
    const r = await n.say({ number: `n-${code.replace('_', '-')}`, input: { text: code } })
    assert.deepEqual([r.status, r.body.ok, r.body.refusal.code, r.body.refusal.whose, r.body.cost], [REFUSALS[code].status, false, code, REFUSALS[code].whose, { micros: 100, payer: 'asker' }], code)
    assert.ok(r.body.refusal.todo && r.body.refusal.why)
  }
  const good = await n.say({ input: { text: 'hello' } })
  assert.deepEqual([good.body.answer, good.body.engine, good.body.model, good.body.cost], ['hello by v-1 with k', 'voice', 'v-1', { micros: 200, payer: 'asker' }])
  assert.deepEqual([paid.length, paid[0].payer, paid.filter((l) => !l.ok).length, JSON.stringify(paid).includes('hello')], [12, 'own', 5, false])
  assert.equal(n.totals(Date.now() - 1e6, Date.now() + 1).total.micros, 700)
})

test('no key: whose care, the window, no number taken; an owner who pays has the care of an empty account', async () => {
  const voice = { sheet: { service: 'Voice', payer: 'caller', keys: 'https://voice.example/keys' }, call: async () => { throw new Refusal('no_money') } }
  let key = /** @type {any} */ ({ ok: false, code: 'no_key', whose: 'asker', why: 'no key yet', window: 'npm run ask-person …' })
  const n = native({ sheet: { engines: ['voice'] }, engines: { voice }, run: ({ engine }) => engine('x') }, { keyOf: async () => key })
  const r = await n.say({ number: 'a', input: { text: 'x' } })
  assert.deepEqual([r.status, r.body.refusal.code, r.body.refusal.window], [412, 'no_key', 'npm run ask-person …'])
  assert.deepEqual((await n.access('hq')).engines.map((e) => [e.engine, e.open, e.groups, e.page]), [['voice', false, ['words'], 'https://voice.example/keys']])
  key = { ok: true, key: 'k', payer: 'owner' }
  assert.deepEqual([(await n.say({ number: 'a', input: { text: 'x' } })).body.refusal.whose, n.totals(Date.now() - 1e6, Date.now() + 1).hands.map((h) => [h.code, h.whose, h.count])], ['architect', [['no_money', 'architect', 1]]])
})

test('a long work: the door waits as long as it is asked to, then gives a number; the end is told by a number alone and read by it', async () => {
  let go = (_) => {}
  const n = native({ sheet: { wait: 0 }, run: ({ ready }) => { ready(Date.parse('2026-12-30T10:00:00Z')); return new Promise((ok) => { go = ok }) } })
  const t = Date.now(), r = await n.say({ number: 'film', wait: 0.2, input: { text: 'a' } })
  assert.ok(Date.now() - t >= 190 && Date.now() - t < 1500)
  assert.deepEqual([r.status, r.body.state, r.body.look, r.body.ready], [202, 'working', '/api/callers/hq/jobs/film', '2026-12-30T10:00:00.000Z'])
  go({ seconds: 9 })
  await until(() => n.heard.length)
  assert.deepEqual([n.look('hq', 'film').body.answer, n.heard[0].slice(0, 2), n.heard[0][2].event, n.heard[0][2].number, n.heard[0][2].key], [{ seconds: 9 }, ['hq', '/api/job-done'], 'job.ended', 'film', 'film'])
  await n.say({ input: { text: 'b' }, wait: 5 }).catch(() => {})
}, { timeout: 9000 })

test('seats: the second waits; too many are told to come again; a stop frees the seat and a stopped tool keeps nothing more', async () => {
  const order = [], go = {}, n = native({ sheet: { queue: 2, wait: 0 }, run: ({ number, signal, keep }) => new Promise((ok, no) => { order.push(number); go[number] = ok; signal.addEventListener('abort', () => { try { keep(1); order.push('kept') } catch { /* it is stopped */ } no(signal.reason) }) }) })
  for (const number of ['a', 'b', 'c']) await n.say({ number, input: { text: 'x' } })
  const busy = await n.say({ number: 'd', input: { text: 'x' } })
  assert.deepEqual([order, n.look('hq', 'b').body.state, busy.status, busy.body.refusal.code, busy.body.refusal.retryAfter], [['a'], 'queued', 429, 'busy', 60])
  assert.deepEqual([n.stop('hq', 'a').status, n.stop('hq', 'a').body.refusal.code], [409, 'stopped'])
  await until(() => order.length === 2)
  n.stop('hq', 'c')
  go.b('done')
  await until(() => n.look('hq', 'b').body.state === 'done')
  assert.deepEqual([order, linesOf(n).map((l) => l.end)], [['a', 'b'], ['busy', 'stopped', 'stopped', 'ok']])
})

test('a request that waits for the world holds no seat; what comes is put in once, a late one too; its days are over: it is done', async () => {
  let t = Date.parse('2026-12-30T10:00:00Z')
  const n = native({ sheet: { wait: 0 }, look: ({ give }) => give({ id: 'seen', text: 'looked outside' }), run: async ({ input }) => (input.text === 'ask' ? { wait: t + 60_000, answer: 'sent' } : 'sent') }, { now: () => t })
  for (const [number, words] of [['a', 'ask'], ['b', 'ask'], ['c', 'tell']]) await n.say({ number, input: { text: words } })
  await until(() => n.look('hq', 'c').body.state === 'done')
  const a = n.look('hq', 'a').body
  assert.deepEqual([a.state, a.soFar, a.items.map((i) => i.id)], ['waiting', 'sent', ['seen']])
  assert.deepEqual([n.keeper.give('hq', 'a', { id: '1' }), n.keeper.give('hq', 'a', { id: '1' }), n.keeper.give('other', 'a', { id: '2' }), n.keeper.give('hq', 'a', {})], [true, false, false, false])
  t += 61_000
  n.keeper.pump()
  const end = n.look('hq', 'a').body
  assert.deepEqual([end.state, end.answer, end.items.length, n.keeper.give('hq', 'a', { id: '3' }), n.look('hq', 'a').body.items.length], ['done', 'sent', 2, true, 3])
})

test('a picture lies beside its answer, is given to its asker alone and goes with the words', async () => {
  let t = Date.parse('2026-12-30T10:00:00Z')
  const dir = dirOf(), n = native({ run: async ({ file }) => { file('cover.svg', '<svg/>', 'image/svg+xml'); return { width: 4 } } }, { now: () => t, dir })
  const r = await n.say({ number: 'Cover-1', input: { text: 'secret words' } })
  assert.deepEqual(r.body.files, [{ name: 'cover.svg', type: 'image/svg+xml', bytes: 6, url: '/api/callers/hq/jobs/Cover-1/cover.svg' }])
  const f = n.fileOf('hq', 'Cover-1', 'cover.svg')
  assert.deepEqual([readFileSync(f?.path ?? '', 'utf8'), n.fileOf('other', 'Cover-1', 'cover.svg'), n.fileOf('hq', 'Cover-1', '../x'), n.fileOf('hq', 'cover-1', 'cover.svg')], ['<svg/>', null, null, null])
  const lines = readFileSync(join(dir, 'lines', '2026-12-30.jsonl'), 'utf8')
  assert.ok(!lines.includes('secret') && lines.includes('Cover-1'), 'the journal has no word of the request')
  t += 2 * 86_400_000
  await n.say({ input: { text: 'next' } })
  assert.deepEqual([existsSync(f?.path ?? ''), n.look('hq', 'Cover-1').body.refusal.code, (await n.say({ number: 'Cover-1', input: { text: 'secret words' } })).body.refusal.code, linesOf(n).length], [false, 'answer_gone', 'answer_gone', 2], 'never a second payment')
})

test('words that a tool names in “erase” go at the end, however it ends', async () => {
  const dir = dirOf(), n = native({ sheet: { erase: ['text'] }, run: async ({ input }) => { if (input.tone === 'loud') throw new Error('no'); return 1 } }, { dir })
  await n.say({ number: 'a', input: { text: 'SECRET' } })
  await n.say({ number: 'b', input: { text: 'SECRET', tone: 'loud' } })
  const day = readdirSync(join(dir, 'ended'))[0]
  for (const f of ['a', 'b']) assert.ok(!readFileSync(join(dir, 'ended', day, 'hq', `${f}.json`), 'utf8').includes('SECRET'), f)
  assert.equal((await n.say({ number: 'a', input: { text: 'SECRET' } })).body.answer, 1)
  assert.equal((await n.say({ number: 'a', input: { text: 'OTHER' } })).body.refusal.code, 'other_input')
})

test('thousands of small calls leave sums and no files', async () => {
  const dir = dirOf(), n = native({ sheet: { kind: 'often' }, run: async ({ input }) => { if (input.tone === 'loud') throw new Refusal('service_refused'); return input.text.length } }, { dir })
  for (let i = 0; i < 300; i++) assert.equal((await n.say({ input: { text: 'abc' } })).body.answer, 3)
  assert.equal((await n.say({ input: { text: 'abc', tone: 'loud' } })).body.refusal.code, 'service_refused')
  const t = n.totals(Date.now() - 1e6, Date.now() + 1)
  assert.deepEqual([t.total.requests, t.total.refused, linesOf(n).length, existsSync(join(dir, 'now')), existsSync(join(dir, 'ended'))], [301, 1, 2, false, false])
})

test('an asker says what it wants to be told first; what it slept through stands in its box', async () => {
  const n = native({ sheet: { events: [{ name: 'half', what: 'half of it' }] }, run: async ({ event }) => { event('half', 'part 1 of 2'); return 1 } }, { tell: async () => { throw new Error('asleep') } })
  await n.say({ number: 'a', input: { text: 'x' } })
  assert.deepEqual(n.came('hq', 0).came, [], 'nobody asked for it')
  assert.deepEqual([n.want('hq', { want: ['half'] }).status, n.want('hq', { want: ['words/half'], door: 'http://evil' }).status, n.want('hq', { want: ['words/half', 'job.ended'], door: '/api/heard' }).status], [422, 422, 200])
  await n.say({ number: 'b', input: { text: 'x' } })
  assert.equal(n.announce('contract.changed'), 0)
  const box = n.came('hq', 0).came
  assert.deepEqual([box.map((e) => [e.event, e.number, e.note]), n.came('hq', box[0].id).came.length], [[['words/half', 'b', 'part 1 of 2']], 0])
})

/** A process of its own that carries a request and is killed in it. */
const carrier = (dir, out) => {
  const file = join(dir, 'carrier.mjs')
  writeFileSync(file, `import { appendFileSync, readFileSync } from 'node:fs'
import { createRequests } from ${JSON.stringify(pathToFileURL(join(import.meta.dirname, 'requests.mjs')).href)}
const sent = (id) => { try { return readFileSync(${JSON.stringify(out)}, 'utf8').includes(id) } catch { return false } }
const say = { examples: [], sheet: { name: 'say', what: '', version: '1.0.0', engines: [], input: { type: 'object' }, wait: 0 }, run: async ({ kept, keep, number }) => {
  if (!kept) keep({ sending: number })
  if (process.env.FORGETS || !sent(number)) appendFileSync(${JSON.stringify(out)}, number + '\\n')
  if (!process.env.SECOND) await new Promise((r) => setTimeout(r, 60_000))
  return kept ? 'after a cut' : 'at once' } }
const n = createRequests({ dir: ${JSON.stringify(join(dir, 'requests'))}, groups: { words: { what: '', tools: { say } } }, engines: {}, keyOf: async () => ({ ok: true }), log: () => {} })
if (process.env.SECOND) n.resume(); else await n.ask('hq', 'words', 'say', { number: 'night' })
setInterval(() => { if (n.look('hq', 'night').body.state === 'done') process.exit(0) }, 20)
`)
  return (env) => spawn(process.execPath, [file], { env: { ...process.env, ...env }, stdio: 'inherit' })
}
for (const [title, env, want] of /** @type {[string, any, number][]} */ ([['killed after the letter went out: begun again, it asks first: one letter, one line', {}, 1], ['negative: a tool that does not ask first sends two letters', { FORGETS: '1' }, 2]])) {
  test(title, async () => {
    const dir = dirOf(), out = join(dir, 'sent.txt'), start = carrier(dir, out), first = start(env), sent = () => { try { return readFileSync(out, 'utf8').trim().split('\n').length } catch { return 0 } }
    await until(() => sent() === 1)
    const other = native({ run: async () => { appendFileSync(out, 'stolen\n') } }, { dir: join(dir, 'requests') })
    assert.deepEqual([other.keeper.pump(), other.look('hq', 'night').body.state], [0, 'working'], 'while the first is alive nobody takes its request')
    first.kill('SIGKILL')
    await new Promise((r) => first.once('exit', r))
    await new Promise((r) => start({ ...env, SECOND: '1' }).once('exit', r))
    assert.deepEqual([other.look('hq', 'night').body.answer, sent(), linesOf(other).length, other.came('hq', 0).came.length], ['after a cut', want, 1, 1])
  })
}

test('cut between the end and its line, and between the line and the move: one line either way', async () => {
  const dir = dirOf(), n = native({ run: async () => 1 }, { dir }), day = new Date().toISOString().slice(0, 10)
  for (const number of ['a', 'b']) await n.say({ number, input: { text: 'x' } })
  const back = (number) => { const r = JSON.parse(readFileSync(join(dir, 'ended', day, 'hq', `${number}.json`), 'utf8')); rmSync(join(dir, 'ended', day, 'hq', `${number}.json`)); writeFileSync(join(dir, 'now', 'hq', `${number}.json`), JSON.stringify({ ...r, owner: 999_999_999 })) }
  back('a')
  back('b')
  const file = join(dir, 'lines', `${day}.jsonl`)
  writeFileSync(file, readFileSync(file, 'utf8').split('\n').filter((l) => !l.includes('"b"')).join('\n'))
  const next = native({ run: async () => 2 }, { dir })
  next.resume()
  assert.deepEqual([linesOf(next).map((l) => l.number).sort(), next.look('hq', 'a').body.answer, readdirSync(join(dir, 'now', 'hq'))], [['a', 'b'], 1, []])
})

test('a request that brings the process down each time ends in words', async () => {
  const dir = dirOf(), n = native({ sheet: { wait: 0 }, run: () => new Promise(() => {}) }, { dir })
  await n.say({ number: 'x', input: { text: 'x' } })
  const file = join(dir, 'now', 'hq', 'x.json')
  writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), owner: 999_999_999, starts: 5 }))
  const next = native({ run: async () => 1 }, { dir })
  next.resume()
  assert.match(next.look('hq', 'x').body.refusal.why, /never came to an end/)
})

test('a tool learns who asks only by its sheet, and only from the key: what two askers keep stands apart', async () => {
  const kept = /** @type {Record<string, string[]>} */ ({}), met = /** @type {any[]} */ ([])
  const tool = {
    check: (o) => { met.push(['check', 'who' in o, o.who]); return null },
    run: async (o) => { met.push(['run', 'who' in o, o.who]); (kept[o.who] ??= []).push(o.input.text); return o.input.tone === 'loud' ? { wait: Date.now() + 60_000, answer: null } : [...kept[o.who]] },
    look: (o) => { met.push(['look', 'who' in o, o.who]) },
  }
  for (const kind of [undefined, 'often']) {
    const n = native({ ...tool, sheet: { needs: ['who'], kind } })
    for (const k of Object.keys(kept)) delete kept[k]
    assert.deepEqual([(await n.say({ input: { text: 'a' } }, 'hq')).body.answer, (await n.say({ input: { text: 'b' } }, 'studio')).body.answer, (await n.say({ input: { text: 'c' } }, 'hq')).body.answer], [['a'], ['b'], ['a', 'c']], String(kind))
    const lie = await n.say({ who: 'studio', input: { text: 'd' } }, 'hq')
    assert.deepEqual([lie.status, lie.body.refusal.code, kept.studio], [422, 'bad_request', ['b']], 'an asker named in the request is not believed')
  }
  met.length = 0
  const waits = native({ ...tool, sheet: { needs: ['who'], wait: 0 } })
  await waits.say({ number: 'w', input: { text: 'x', tone: 'loud' } }, 'studio')
  await until(() => waits.look('studio', 'w').body.state === 'waiting')
  waits.look('studio', 'w')
  assert.deepEqual([...new Set(met.map((m) => m.join()))].sort(), ['check,true,studio', 'look,true,studio', 'run,true,studio'])
  met.length = 0
  const blind = native({ ...tool, sheet: { wait: 0 } })
  await blind.say({ number: 'w', input: { text: 'x', tone: 'loud' } }, 'studio')
  await until(() => blind.look('studio', 'w').body.state === 'waiting')
  blind.look('studio', 'w')
  assert.deepEqual([...new Set(met.map((m) => m.join()))].sort(), ['check,false,', 'look,false,', 'run,false,'], 'negative: without the line of the sheet nobody is named')
})

test('an element without a tool says so', async () => {
  const empty = createRequests({ dir: dirOf(), self: 'me', groups: {}, engines: {}, keyOf: async () => ({ ok: true, key: 'k', payer: 'asker' }), tell: async () => {}, ledger: () => {}, log: () => {} })
  const { status, body } = await empty.ask('hq', 'words', 'count', { input: {} })
  assert.deepEqual([status, body.refusal.code, body.refusal.why], [404, 'no_tool', 'there is no group “words”: this element has no tool yet'])
})
