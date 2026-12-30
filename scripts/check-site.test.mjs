// The guard of the words of a page: a word that is not for a reader is red with what stands instead, and code, addresses and the head of a page are not judged.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { oldWords } from './check-site.mjs'

test('a page that speaks of a sheet is red, and the line names the word that stands instead', () => {
  const wrong = oldWords('Every tool has a sheet with its price.\n')
  assert.equal(wrong.length, 1)
  assert.match(wrong[0], /“sheet”.*description/)
})

test('the same page without the word is green', () => {
  assert.deepEqual(oldWords('Every tool has a description with its price.\n'), [])
})

test('code, an address and the head of a page are not judged; a search engine is one', () => {
  assert.deepEqual(oldWords('title: The sheet of a tool\nRun `npm run sheet`, then read [the list](/build/sheet).\n\n```json\n{ "caller": "blog" }\n```\n\nA search engine reads the page.\n'), [])
})
