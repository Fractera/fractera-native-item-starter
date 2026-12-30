#!/usr/bin/env node
// A NEW LOOK, TRIED BEFORE IT IS CHOSEN. What a prototype is: scripts/prototype-lib.mjs.
//   npm run prototype -- new <id> --skill <mark> [--ref <address> --ref-caption "<what is good in it>"]… [--title "<name>"]
//   npm run prototype -- done <id>     the look is whole and readable: it may be shown
//   npm run prototype -- list
//   npm run design:pin -- <id>         the person chose it: its tokens are the look of the site
import { copyFileSync, existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { unreadable } from './check-contrast.mjs'
import { BRANCHES, ID, ROOT, SKILL_MARK, archive, designFile, folder, passportFile, prototypes, readJson, recordProblems, tokenProblems } from './prototype-lib.mjs'

const [cmd, id, ...rest] = process.argv.slice(2)
const flags = (name) => rest.flatMap((v, i) => (v === name ? [rest[i + 1] ?? ''] : []))
const fail = (why) => { console.log(`===PROTOTYPE_FAIL=== ${why}`); process.exit(1) }
const write = (file, value) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`) }

if (cmd === 'list') {
  const all = prototypes()
  if (!all.length) console.log('===PROTOTYPE_LIST=== none')
  for (const n of all) { const p = readJson(join(folder(), n, 'prototype.json')); console.log(`${n} · ${p?.status ?? '?'} · ${p?.skill ?? '?'} · /prototypes/${n}`) }
  process.exit(0)
}
if (!['new', 'done', 'pin'].includes(cmd)) fail('commands: new <id> --skill <mark> · done <id> · list · pin <id>')
if (!id || !ID.test(id)) fail('the id is small latin letters, digits and dashes')
const dir = join(folder(), id), record = readJson(join(dir, 'prototype.json')), tokens = readJson(join(dir, 'tokens.json'))
const wrong = () => [...recordProblems(record, id), ...tokenProblems(tokens), ...unreadable(tokens?.colors?.light ?? {}).map((w) => `tokens.json: ${w}`)]

if (cmd === 'new') {
  if (existsSync(dir)) fail(`${id} is there already: take another id, or go on inside it`)
  const [skill] = flags('--skill'), [title] = flags('--title'), words = flags('--ref-caption')
  if (!SKILL_MARK.test(skill ?? '')) fail('--skill <mark> is the design skill this look is made by')
  const references = flags('--ref').map((url, i) => ({ url, ...(words[i] ? { caption: words[i] } : {}) }))
  const now = readJson(designFile()) ?? {}
  write(join(dir, 'tokens.json'), Object.fromEntries(BRANCHES.filter((b) => now[b]).map((b) => [b, now[b]])))
  write(join(dir, 'prototype.json'), { id, skill, from: 'home', references, status: 'draft', createdAt: new Date().toISOString(), ...(title ? { title } : {}) })
  console.log(`===PROTOTYPE_NEW=== own/prototypes/${id}: a copy of today's tokens, ${references.length} examples. It is drawn at /prototypes/${id}.
Next: tokens.json first, the whole look: colours, fonts (lib/design/local-fonts.json has their names), type, shape, motion. Then DESIGN.md,
the rules tokens cannot hold. Then: npm run prototype -- done ${id}`)
}

if (cmd === 'done') {
  const out = [...wrong(), ...(existsSync(join(dir, 'DESIGN.md')) ? [] : ['DESIGN.md is missing: the rules of the look that tokens cannot hold'])]
  if (out.length) fail(`${id} is not ready:\n  ${out.join('\n  ')}`)
  write(join(dir, 'prototype.json'), { ...record, status: 'ready', readyAt: new Date().toISOString() })
  console.log(`===PROTOTYPE_READY=== ${id}: /prototypes/${id}. Take its pictures into shots/ (desktop.png, mobile.png), commit, tell the core.`)
}

if (cmd === 'pin') {
  if (!['ready', 'pinned'].includes(record?.status)) fail(`${id} is “${record?.status ?? 'unknown'}”: only a ready one is chosen (npm run prototype -- done ${id})`)
  const out = wrong()
  if (out.length) fail(`${id} is not chosen, nothing has moved:\n  ${out.join('\n  ')}`)
  const at = new Date().toISOString(), look = { ...(readJson(designFile()) ?? {}) }, passport = readJson(passportFile()) ?? {}
  for (const b of BRANCHES) { if (tokens[b] === undefined) delete look[b]; else look[b] = tokens[b] }
  write(designFile(), look)
  if (existsSync(join(dir, 'DESIGN.md'))) copyFileSync(join(dir, 'DESIGN.md'), join(ROOT, 'own', 'DESIGN.md'))
  const pinned = { prototype: id, skill: record.skill, at, ...(record.references?.length ? { references: record.references } : {}) }
  write(passportFile(), { ...passport, designSkill: record.skill, design: { ...(passport.design ?? {}), skill: record.skill, pinned } })
  mkdirSync(archive(), { recursive: true })
  for (const n of prototypes()) {
    const from = join(folder(), n), to = join(archive(), n)
    write(join(from, 'prototype.json'), { ...readJson(join(from, 'prototype.json')), status: n === id ? 'pinned' : 'archived', closedAt: at })
    rmSync(to, { recursive: true, force: true })
    renameSync(from, to)
  }
  console.log(`===DESIGN_PINNED=== ${id} (${record.skill}): its tokens are DESIGN-CONFIG/design-config.json, its rules are own/DESIGN.md, the passport names it.
All the prototypes are in own/prototypes/_archive. Look at the site (npm run eyes), commit, npm run describe:publish.`)
}
