// `npm run design:take -- <own/development/pre-steps/<…>.look-from-<id>.json>`: applies a neighbour's look that the core put into the intake.
// The core makes that file and a request when it is told to give this element a sibling's look. It is a copy: later changes there stay there.
// `design` in OWN-SERVICE-PROPS.json takes the brief (`inheritedFrom` names the source), `designSkill` its skill. References lose their pictures.
// In DESIGN-CONFIG/design-config.json each branch that came (colors, fonts, type, shape, motion) replaces this one. The other branches stay.
// Next: `npm run eyes` on the pages, commit, the person approves. No build is needed: a saved token redraws the pages.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const BRANCHES = ['colors', 'fonts', 'type', 'shape', 'motion']
const isObj = (v) => typeof v === 'object' && v !== null && !Array.isArray(v)
const fail = (m) => { console.error(`===DESIGN_TAKE_FAILED=== ${m}`); process.exit(1) }
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''))

const arg = process.argv[2]
if (!arg) fail('npm run design:take -- <own/development/pre-steps/…look-from-<id>.json> — the file the core put into your intake')
const file = resolve(ROOT, arg)
if (!existsSync(file)) fail(`no file ${arg}`)
let look
try { look = readJson(file) } catch (e) { fail(`${arg} is not JSON: ${e.message}`) }
if (!isObj(look) || typeof look.from !== 'string' || !isObj(look.brief)) fail(`${arg} is not a look from the core (from, brief, tokens)`)
if (look.tokens !== null && look.tokens !== undefined && !isObj(look.tokens)) fail(`${arg}: tokens must be an object or null`)
const unknown = Object.keys(look.tokens ?? {}).filter((b) => !BRANCHES.includes(b))
if (unknown.length) fail(`${arg}: unknown token branches ${unknown.join(', ')} — only ${BRANCHES.join(', ')}`)

const propsFile = join(ROOT, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json')
const props = readJson(propsFile)
const brief = { ...look.brief, inheritedFrom: look.from }
for (const r of Array.isArray(brief.references) ? brief.references : []) delete r.media
props.design = brief
if (typeof brief.skill === 'string' && brief.skill) props.designSkill = brief.skill
writeFileSync(propsFile, JSON.stringify(props, null, 2) + '\n', 'utf8')

const cfgFile = join(ROOT, 'DESIGN-CONFIG', 'design-config.json')
const cfg = existsSync(cfgFile) ? readJson(cfgFile) : {}
const taken = BRANCHES.filter((b) => isObj(look.tokens?.[b]))
for (const b of taken) cfg[b] = look.tokens[b]
if (taken.length) writeFileSync(cfgFile, JSON.stringify(cfg, null, 2) + '\n', 'utf8')

console.log(`===DESIGN_TAKEN=== from ${look.from}: brief ${Object.keys(look.brief).join(', ') || '—'}; tokens ${taken.join(', ') || '—'}${props.designSkill ? `; design skill ${props.designSkill}` : ''}`)
console.log('Next: npm run check:config-schemas, npm run eyes on the home page and a working page, commit, show the person; move the request to pre-steps/handled/.')
