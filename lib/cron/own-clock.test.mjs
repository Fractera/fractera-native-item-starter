// The element's own minute: `node lib/cron/own-clock.test.mjs`.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ownClock } from './own-clock.mjs'

const minute = new Date('2027-01-02T04:30:00Z')
test('no own/clock.mjs: nothing is begun', () => assert.equal(ownClock(null)(minute), null))
test('the minute is handed over; while one works, the next is left out and said once when it lasts', async () => {
  const came = [], said = []
  let go = (_) => {}, now = 1000
  const run = ownClock({ tick: async ({ at }) => { came.push(at); await new Promise((r) => { go = r }) } }, { now: () => now, log: (l) => said.push(l) })
  const first = run(minute)
  assert.equal(run(minute), null)
  assert.deepEqual([came, said], [[minute], []])
  now += 11 * 60_000
  run(minute); run(minute)
  assert.equal(said.length, 1)
  go(undefined)
  await first
  const second = run(minute)
  assert.equal(came.length, 2, 'the next minute works again')
  go(undefined)
  await second
})
test('what falls is said and stops nothing, a plain function too', async () => {
  const said = [], run = ownClock({ tick: () => { throw new Error('the disk is full') } }, { log: (l) => said.push(l) })
  await run(minute)
  await run(minute)
  assert.equal(said.length, 2)
  assert.match(said[0], /own\/clock\.mjs failed: the disk is full/)
})
