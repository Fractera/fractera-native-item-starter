import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { starterSite } from './pages.mjs'

// THE ADDRESS GOOGLE IS SENT TO. The chat through Google names the site of THIS element in the line before a question, so Google reads that site and
// answers from it. Every element of Fractera has its site at `<its name>.fractera.ai`: «Text to Speech» is text-to-speech.fractera.ai. The address in
// the network is made by the owner of fractera.ai; the element only says it. An element with another live site names it in `address` of `own/guide/site.json`.

/** A name as the first word of an address: «Text to Speech» is `text-to-speech`. Empty when the name has no Latin letter and no digit. @param {string} name */
export const addressWord = (name) => name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 63).replace(/-$/, '')

/**
 * The address of the site of an element, without `https://`.
 * @param {{ name: string, starter: boolean, file: { zone: string, ofStarterAddress: string, address?: string } }} o `file` is `site.json`
 */
export function guideAddress({ name, starter, file }) {
  if (file.address) return file.address.replace(/^https?:\/\//, '').replace(/\/+$/, '')
  if (starter) return file.ofStarterAddress
  const word = addressWord(name)
  return word ? `${word}.${file.zone}` : file.zone
}

/** The same address, read from the files of an element: for the checks. @param {string} root @param {{ id?: string, name?: string }} passport */
export function addressOn(root, passport) {
  const read = (/** @type {string[]} */ ...at) => { const f = join(root, ...at, 'guide', 'site.json'); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {} }
  return guideAddress({ name: passport.name ?? '', starter: starterSite(root, passport.id ?? ''), file: { ...read(), ...read('own') } })
}
