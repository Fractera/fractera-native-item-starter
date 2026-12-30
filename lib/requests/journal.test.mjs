// Samples of the journal and the totals: `node lib/requests/journal.test.mjs`; exit code 1 on any miss.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { appendFileSync, existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { createJournal } from './journal.mjs'
import { byOrder, handsOf, totalOf } from './totals.mjs'

const dirs = [], dirOf = () => { const d = mkdtempSync(join(tmpdir(), 'journal-test-')); dirs.push(d); return d }
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
const DAY = 86_400_000, at = (s) => Date.parse(s)
const line = (more) => ({ at: 0, who: 'hq', group: 'pictures', tool: 'cover', v: '1.0.0', end: 'ok', ms: 900, micros: 0, payer: 'asker', ...more })

/** The day of the drawing that was approved: 1 392 requests of three askers, 9 refusals, 3,40 $. */
export const APPROVED = [
  ['hq', 'pictures', 'cover', 640, 1_800_000], ['hq', 'pictures', 'illustration', 212, 660_000], ['hq', 'pictures', 'background', 60, 150_000],
  ['hq', 'texts', 'post', 331, 340_000], ['hq', 'sound', 'voice-over', 32, 150_000],
  ['studio', 'pictures', 'cover', 96, 280_000], ['voice', 'sound', 'voice-over', 12, 20_000],
]
export function writeApproved(journal, from) {
  let i = 0
  for (const [who, group, tool, n, micros] of APPROVED) {
    for (let k = 0; k < n; k++) journal.write(line({ at: from + Math.round((i++ / 1383) * 13 * 3_600_000), who, group, tool, engine: group, micros: Math.floor(micros / n) + (k < micros % n ? 1 : 0), number: `${who}-${i}`, order: k < 38 && group === 'pictures' && who === 'hq' && tool === 'cover' ? '214' : undefined }))
  }
  for (let k = 0; k < 9; k++) journal.write(line({ at: from + 13 * 3_600_000 + 2_400_000 + k * 60_000, group: 'sound', tool: 'voice-over', engine: 'sound', end: 'no_money', micros: 0, number: `no-${k}`, order: '209' }))
}

test('the day of the approved drawing: 1 392 requests of three askers give exactly its numbers, folded or not', () => {
  let now = at('2026-12-30T19:40:00Z')
  const dir = dirOf(), j = createJournal({ dir, now: () => now }), from = at('2026-12-30T00:00:00Z')
  writeApproved(j, from)
  const look = (journal) => totalOf({ rows: journal.rows(from, from + DAY), hands: handsOf(journal.lines(from, from + DAY)), working: 0, from, to: from + DAY })
  const t = look(j)
  assert.deepEqual([t.total.requests, t.total.answered, t.total.refused, t.total.micros], [1392, 1383, 9, 3_400_000])
  assert.deepEqual(t.callers.map((c) => [c.who, c.requests, c.micros]), [['hq', 1284, 3_100_000], ['studio', 96, 280_000], ['voice', 12, 20_000]])
  assert.deepEqual(t.callers[0].groups.map((g) => [g.group, g.requests, g.micros]), [['pictures', 912, 2_610_000], ['texts', 331, 340_000], ['sound', 41, 150_000]])
  assert.deepEqual(t.callers[0].groups[0].tools.map((x) => [x.tool, x.requests, x.micros]), [['cover', 640, 1_800_000], ['illustration', 212, 660_000], ['background', 60, 150_000]])
  assert.deepEqual(t.hands, [{ code: 'no_money', whose: 'asker', who: 'hq', group: 'sound', engine: 'sound', count: 9, since: '2026-12-30T13:40:00.000Z', last: '2026-12-30T13:48:00.000Z' }])
  assert.deepEqual(byOrder(j.lines(from, from + DAY, 'hq')).map((o) => [o.order, o.requests, o.refused, o.groups]), [['209', 9, 9, ['sound']], ['214', 38, 0, ['pictures']]])
  now += DAY
  const later = createJournal({ dir, now: () => now }), folded = look(later)
  assert.deepEqual(folded, t, 'a closed day is folded and says the same')
  assert.deepEqual(readdirSync(join(dir, 'sums')), ['2026-12-30.json'])
  rmSync(join(dir, 'lines', '2026-12-30.jsonl'))
  assert.deepEqual(later.rows(from, from + DAY).length, j.rows(from, from + DAY).length, 'the sums live without the lines')
  const parts = [0, 6, 12, 18].map((h) => later.rows(from + h * 3_600_000, from + (h + 6) * 3_600_000).reduce((a, r) => a + r.n, 0))
  assert.equal(parts.reduce((a, b) => a + b), 1392, 'no quarter of an hour is counted twice or lost')
})

test('a day in Vladivostok and a day in Madrid are two different days of one journal', () => {
  const now = at('2026-12-31T12:00:00Z'), j = createJournal({ dir: dirOf(), now: () => now })
  // 30 December, 14:30 in Vladivostok is 05:30 in Madrid; 30 December, 23:30 in Madrid is already 31 December, 08:30 in Vladivostok
  for (const t of ['2026-12-29T15:00:00Z', '2026-12-30T04:30:00Z', '2026-12-30T22:30:00Z']) j.write(line({ at: at(t), micros: 100 }))
  const count = (a, b) => j.rows(at(a), at(b)).reduce((n, r) => n + r.n, 0)
  assert.equal(count('2026-12-30T00:00:00+10:00', '2026-12-31T00:00:00+10:00'), 2, 'Vladivostok: the one of 01:00 and the one of 14:30')
  assert.equal(count('2026-12-30T00:00:00+01:00', '2026-12-31T00:00:00+01:00'), 2, 'Madrid: the one of 05:30 and the one of 23:30')
  assert.equal(count('2026-12-31T00:00:00+10:00', '2026-12-31T22:00:00+10:00'), 1)
  assert.equal(count('2026-12-30T00:00:00+05:45', '2026-12-31T00:00:00+05:45'), 1, 'Nepal keeps its quarter of an hour: 23:45 of the 29th is not its 30th… the one of 10:15 is')
})

test('half a line left by a cut costs nothing but itself', () => {
  const now = at('2026-12-30T10:00:00Z'), dir = dirOf(), file = join(dir, 'lines', '2026-12-30.jsonl')
  createJournal({ dir, now: () => now }).write(line({ at: now, number: 'a' }))
  appendFileSync(file, '{"at":17980')
  const j = createJournal({ dir, now: () => now })
  assert.equal(j.rows(now - 1e6, now + 1e6).reduce((n, r) => n + r.n, 0), 1)
  j.write(line({ at: now, number: 'b' }))
  assert.deepEqual([j.rows(now - 1e6, now + 1e6).reduce((n, r) => n + r.n, 0), j.lines(now - 1, now + 1).map((l) => l.number)], [2, ['a', 'b']])
})

test('two processes write into one day: no line is lost, and a reader sees the lines of the other', async () => {
  const dir = dirOf(), script = join(dir, 'w.mjs')
  writeFileSync(script, `import { createJournal } from ${JSON.stringify(pathToFileURL(join(import.meta.dirname, 'journal.mjs')).href)}
const j = createJournal({ dir: ${JSON.stringify(dir)} })
for (let i = 0; i < 2000; i++) j.write({ at: Date.now(), who: process.argv[2], group: 'g', tool: 't', end: 'ok', ms: 1, micros: 1, payer: 'asker', number: 'n' + i })`)
  const reader = createJournal({ dir }), from = Date.now() - 1e6, sum = () => reader.rows(from, Date.now() + 1e6).reduce((n, r) => n + r.n, 0)
  const both = ['one', 'two'].map((w) => new Promise((ok) => spawn(process.execPath, [script, w], { stdio: 'inherit' }).once('exit', ok)))
  sum()
  await Promise.all(both)
  assert.deepEqual([sum(), sum(), reader.has('one', 'n7'), reader.has('one', 'n7', true), reader.has('three', 'n7', true)], [4000, 4000, false, true, false], 'today is the keeper\'s: the journal looks there only when it is asked to')
})

test('lines live ninety days, sums for ever; a number of last month is remembered', () => {
  let now = at('2026-10-01T10:00:00Z')
  const dir = dirOf(), j = createJournal({ dir, now: () => now }), first = now
  j.write(line({ at: now, number: 'old', micros: 5 }))
  now += 30 * DAY
  assert.equal(j.has('hq', 'old'), true)
  now += 65 * DAY
  j.write(line({ at: now, number: 'new', micros: 7 }))
  j.sweep()
  assert.deepEqual([existsSync(join(dir, 'lines', '2026-10-01.jsonl')), j.rows(first - DAY, now + DAY).reduce((n, r) => n + r.micros, 0)], [false, 12])
  assert.deepEqual(j.rows(0, first - DAY), [], 'a time before the first day costs nothing')
})

test('what needs a hand is what has not ended: an answer from the same engine closes it, a silent service never asks for a hand', () => {
  const l = (end, minute, more = {}) => line({ at: minute * 60_000, engine: 'speaker', group: 'sound', end, ...more })
  assert.deepEqual(handsOf([l('no_money', 1), l('no_money', 2), l('ok', 3)]), [])
  assert.deepEqual(handsOf([l('no_money', 1), l('ok', 2, { engine: 'painter', group: 'pictures' }), l('service_silent', 3)]).map((h) => [h.code, h.count]), [['no_money', 1]])
  assert.deepEqual(handsOf([l('no_key', 1), l('no_money', 2), l('no_money', 3, { payer: 'owner' })]).map((h) => [h.code, h.count, h.whose, h.since]), [['no_money', 2, 'asker', '1970-01-01T00:02:00.000Z']])
})
