// The element's own checks in the list of the prebuild: `node scripts/prebuild.test.mjs`.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { CHECKS, checksOf, ownChecks } from './prebuild.mjs'

const root = mkdtempSync(join(tmpdir(), 'own-checks-'))
after(() => rmSync(root, { recursive: true, force: true }))
mkdirSync(join(root, 'own/mail'), { recursive: true })
const list = (text) => { writeFileSync(join(root, 'own/checks.json'), text); return ownChecks(root) }

test('no list: nothing of its own is run', () => assert.deepEqual(ownChecks(root), { checks: [], wrong: [], unlisted: [] }))
test('its lines go after the common ones, a released element leaves its tests out, a test that is not on the list is named', () => {
  for (const f of ['a.test.mjs', 'b.test.mjs', 'words.mjs']) writeFileSync(join(root, 'own/mail', f), '')
  const own = list('["own/mail/a.test.mjs", "own/mail/words.mjs --spoil"]')
  assert.deepEqual([own.wrong, own.unlisted], [[], ['own/mail/b.test.mjs']])
  assert.deepEqual(checksOf(false, own.checks), [...CHECKS, ...own.checks])
  const released = checksOf(true, own.checks)
  assert.deepEqual([released.includes('own/mail/a.test.mjs'), released.at(-1)], [false, 'own/mail/words.mjs --spoil'])
})
test('a line that leads out of own/ and a list that is no list are red', () => {
  for (const line of ['scripts/own.mjs', 'own/../scripts/own.mjs', 'own/a.sh', '-e own/a.mjs', 'own/a.mjs; ls', 7]) assert.equal(list(JSON.stringify([line])).wrong.length, 1, String(line))
  for (const text of ['{}', '[', 'null']) assert.ok(list(text).wrong.length, text)
})
