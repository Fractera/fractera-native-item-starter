#!/usr/bin/env node
// WHAT THE AGENT IS TOLD IS TRUE: npm run check:instruction, and before every build.
// An instruction that names a command, a file or a skill which is gone sends the agent down a dead road, and nobody else would notice.
//   · CLAUDE.md, the same in every native element, ends by taking in own/INSTRUCTION.md; both are short enough to be read at every start
//   · own/INSTRUCTION.md says who this element is and names no road and no code: those lie in the sheets of the tools and in the guide;
//     its private part (<!-- private --> … <!-- /private -->) is for the agent alone and is not judged: the core's words at the birth stand there
//   · every command, file and skill named in the instruction, in the modes and in the skills exists
//   · every tool has a skill for the chat, and a skill has its five parts
//   · every command of package.json stands in scripts/registry.json, and back
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MADE_OF, openWords, readOwn } from '../lib/own/read.mjs'
import { PARTS, OWN_GROUP, partOf, readCommands, readSkills, toolsOf } from '../lib/own/skills.mjs'
import { filesOf } from './check-tree.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const MODES = ['build', 'build-design', 'build-texts']
/** Letters. Every word here is read again at every start of a session, so a new one asks for an old one to go. */
const MOST = { common: 12_000, own: 8_000, mode: 9_000, skill: 9_000, about: 440 }
const HEADS = ['Who I am', 'What comes in and what goes out', 'In which order I work', 'What to watch', 'What I cannot do yet', 'The wish and its skill', 'Evolution']
const KIND = { 'Builder skill': 'build', 'Work skill': 'working', 'Both natures': 'both' }
const PASSES = ['main', 'design', 'texts', 'study']
/** Files that are lawful to name and are not in git: what the machine keeps beside the code, what the node keeps, and what an element makes only when it needs it. */
const BESIDE = /^(\.env\.local|cron\.json|core-report\.json|secrets\.env|runtime\.json|domain\.json|settings\.json|settings\.local\.json|tree-exceptions\.json|refusals\.json|checks\.json|commands\.json|DESIGN\.md|prototype\.json|tokens\.json|SOURCE\.md|SKILL\.md|README\.md|page\.tsx|route\.ts)$/
const FILE = /(?<![\w/.:<>*-])((?:[\w@.()[\]-]+\/)*[\w.[\]-]+\.(?:tsx?|m?js|cjs|jsonl?|md|css|sh))\b/g

/** What a text names and is not there. @param {string} where @param {string} text @param {{ commands: Set<string>, names: Set<string>, skills: Set<string>, has: (f: string) => boolean }} known */
export function deadNames(where, text, { commands, names, skills, has }) {
  const out = new Set()
  for (const m of text.matchAll(/npm run ([a-z][\w:-]*)/g)) if (!commands.has(m[1])) out.add(`${where} names the command “npm run ${m[1]}”, and there is none`)
  for (const m of text.matchAll(FILE)) {
    const path = m[1].replace(/^\.\//, ''), name = basename(path)
    if (/[<>*…]/.test(path) || BESIDE.test(name) || has(path)) continue
    if (path.includes('/') ? !names.has(name) : !names.has(name)) out.add(`${where} names the file ${path}, and there is none`)
  }
  for (const m of text.matchAll(/\bskills? ((?:`[a-z][a-z0-9:-]*`(?:,? and |, | or )?)+)/gi)) for (const s of m[1].matchAll(/`([^`]+)`/g)) {
    const name = s[1].split(':').at(-1) ?? ''
    if (!skills.has(name)) out.add(`${where} names the skill “${s[1]}”, and there is none`)
  }
  return [...out]
}

/** What is wrong with the instruction of a folder. @param {string} root @returns {string[]} */
export function instructionWrong(root) {
  const wrong = /** @type {string[]} */ ([]), say = (where, ok, what) => { if (!ok) wrong.push(`${where} ${what}`) }
  const read = (f) => { try { return readFileSync(join(root, f), 'utf8').replace(/\r\n/g, '\n') } catch { return null } }
  const json = (f) => { try { return JSON.parse(read(f) ?? '') } catch { return {} } }
  const common = read('CLAUDE.md') ?? '', all = read('own/INSTRUCTION.md') ?? '', mine = openWords(all), own = readOwn(root), skills = readSkills(root), shelves = readCommands(root)
  const scripts = json('package.json').scripts ?? {}, starter = json('OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json').id === 'item'

  say('CLAUDE.md', common.trimEnd().split('\n').at(-1) === '@own/INSTRUCTION.md', 'must end with the line @own/INSTRUCTION.md: by it the agent reads what only this element is')
  say('CLAUDE.md', common.length <= MOST.common, `has ${common.length} letters, and ${MOST.common} is the most: a detail belongs in a skill or in the guide`)
  if (!all) wrong.push('own/INSTRUCTION.md is missing: nobody knows what only this element is')
  else {
    say('own/INSTRUCTION.md', all.length <= MOST.own, `has ${all.length} letters, and ${MOST.own} is the most`)
    say('own/INSTRUCTION.md', all.split('<!-- private -->').length === all.split('<!-- /private -->').length, 'opens a private part and does not close it: <!-- private --> … <!-- /private -->')
    for (const h of HEADS) say('own/INSTRUCTION.md', new RegExp(`^## ${h}$`, 'm').test(mine), `has no part “## ${h}”`)
    say('own/INSTRUCTION.md', !/\/api\//.test(mine), 'names a road of the server: roads lie in the guide, a tool is asked by its skill')
    say('own/INSTRUCTION.md', !/[\w-]+\.(?:mjs|cjs|tsx?|js)\b/.test(mine), 'names a file of code: say what the element does, the code is found by its folder')
    say('own/INSTRUCTION.md', starter || !/I am the starter/i.test(mine), 'still says “I am the starter”: write who this element is')
  }

  const known = {
    commands: new Set(Object.keys(scripts)), has: (f) => existsSync(join(root, f)),
    names: new Set([...(filesOf(root).files ?? walk(root)).map((f) => basename(f)), ...Object.values(MADE_OF).flat()]), skills: new Set([...skills.common, ...skills.outside, ...skills.own].map((s) => s.name)),
  }
  const told = [['CLAUDE.md', common], ['own/INSTRUCTION.md', mine]]
  for (const m of MODES) {
    const f = `.claude/modes/${m}.md`, text = read(f)
    if (text === null) { wrong.push(`${f} is missing`); continue }
    say(f, text.length <= MOST.mode, `has ${text.length} letters, and ${MOST.mode} is the most`)
    told.push([f, text])
  }
  for (const s of [...skills.common, ...skills.own]) told.push([s.file, `${s.about}\n${s.body}`])
  for (const [where, text] of told) wrong.push(...deadNames(where, text, known))

  for (const dir of skills.stray) wrong.push(`${dir} is a skill of nobody: one of this element lies in own/skills/, one of other people has a SOURCE.md`)
  for (const s of [...skills.common, ...skills.own]) {
    const lead = Object.keys(KIND).find((k) => s.about.startsWith(`${k}.`)), kind = s.body.match(/^\*\*Process: (build|working|both)\*\*/m)?.[1]
    say(s.file, new RegExp(`^name: ${s.name}$`, 'm').test(s.head), `must have “name: ${s.name}” in its head, the name of its folder`)
    say(s.file, /^description: [>|]-?\n( {2}.*\n?)+/m.test(`${s.head}\n`), 'needs its description as “description: >” with the lines under it moved by two spaces: a colon inside a plain line breaks it')
    say(s.file, lead, `must begin its description with one of: ${Object.keys(KIND).join(', ')}`)
    say(s.file, s.about.length <= MOST.about, `has a description of ${s.about.length} letters, and ${MOST.about} is the most: the agent holds all of them in mind`)
    say(s.file, !lead || kind === KIND[lead], `must say **Process: ${KIND[lead ?? 'Both natures']}** in its text, as its description does`)
    say(s.file, s.body.length <= MOST.skill, `has ${s.body.length} letters, and ${MOST.skill} is the most: cut it in two, the first names the second`)
  }
  for (const s of skills.outside) {
    say(`${s.file.replace(/SKILL\.md$/, 'SOURCE.md')}`, /^Process: (build|working|both)\b/m.test(s.source), 'needs a line “Process: build|working|both”')
    const pass = /^Pass:\s*(.+)$/m.exec(s.source)?.[1]?.split(/[\s,;:]+/).filter((p) => /^[a-z]+$/.test(p)) ?? []
    say(`${s.file.replace(/SKILL\.md$/, 'SOURCE.md')}`, PASSES.includes(pass[0]), `needs a line “Pass: ${PASSES.join('|')}”: the node shows a skill only to the session it is for`)
  }
  for (const group of new Set([...skills.common.map((s) => s.group), OWN_GROUP])) {
    const f = `.claude/skills/${group}/.claude-plugin/plugin.json`, plugin = json(f)
    say(f, plugin.name === group && typeof plugin.defaultEnabled === 'boolean', `must have “name”: “${group}” and “defaultEnabled”: Claude Code names the skills by it`)
  }

  const covered = new Set(), there = new Set(own.groups.flatMap((g) => g.tools.map((t) => `${g.name}/${t.name}`)))
  for (const s of skills.own) {
    for (const p of PARTS) say(s.file, partOf(s.body, p), `has nothing under “## ${p}”`)
    for (const t of toolsOf(partOf(s.body, 'The command'))) { covered.add(t); say(s.file, there.has(t), `asks the tool ${t}, and there is none`) }
  }
  for (const t of there) say(`own/tools/${t}`, covered.has(t), 'has no skill in own/skills/: the chat cannot ask it, only an app can')

  const listed = new Map(shelves.flatMap((g) => Object.entries(g.commands).map(([name, c]) => [name, { ...c, check: g.check === true }])))
  for (const name of Object.keys(scripts)) say('scripts/registry.json', listed.has(name), `does not know the command “${name}”: say what it is for (a command of this element alone: own/commands.json)`)
  for (const [name, c] of listed) {
    say('scripts/registry.json', name in scripts, `names the command “${name}”, and package.json has none`)
    say('scripts/registry.json', c.what && (c.check || (c.takes && c.gives)), `“${name}” needs “what”${c.check ? '' : ', “takes” and “gives”'}`)
  }
  return wrong
}
/** The names of files where there is no git. */
function walk(root, at = '') {
  return readdirSync(join(root, at), { withFileTypes: true }).flatMap((e) => (/^(node_modules|\.next.*|\.git)$/.test(e.name) ? [] : e.isDirectory() ? walk(root, at ? `${at}/${e.name}` : e.name) : [at ? `${at}/${e.name}` : e.name]))
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const wrong = instructionWrong(ROOT)
  for (const w of wrong) console.error(`  ✗ ${w}`)
  if (wrong.length) { console.error(`===INSTRUCTION_FAILED=== ${wrong.length}`); process.exit(1) }
  const { common, outside, own } = readSkills(ROOT)
  console.log(`===INSTRUCTION_OK=== ${common.length} common skills, ${own.length} of this element, ${outside.length} of other people, ${readCommands(ROOT).reduce((n, g) => n + Object.keys(g.commands).length, 0)} commands`)
}
