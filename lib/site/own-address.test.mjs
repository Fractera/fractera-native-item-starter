// The address Google is sent to: made of the name of the element, and never of somebody else's.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { guideAddress } from './own-address.mjs'

const file = { zone: 'fractera.ai', ofStarterAddress: 'native-item.fractera.ai' }
for (const [name, address] of [['Text to Speech', 'text-to-speech.fractera.ai'], ['Mail', 'mail.fractera.ai'], ['Browser-use', 'browser-use.fractera.ai'], ['  Café & Co. ', 'cafe-co.fractera.ai'], ['Почта', 'fractera.ai']])
  test(`«${name}» is ${address}`, () => assert.equal(guideAddress({ name, starter: false, file }), address))
test('the starter has an address of its own', () => assert.equal(guideAddress({ name: 'Native Element', starter: true, file }), 'native-item.fractera.ai'))
test('an address the element names goes before its name', () => assert.equal(guideAddress({ name: 'Mail', starter: true, file: { ...file, address: 'https://post.example.com/' } }), 'post.example.com'))
