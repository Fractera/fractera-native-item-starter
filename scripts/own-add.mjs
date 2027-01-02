#!/usr/bin/env node
// A NEW TOOL AND A NEW ENGINE ARE FOLDERS, AND THESE TWO COMMANDS WRITE THEM:
//   npm run tool:add -- <group> <tool> "<what it does>" [--group "<what the group is for>"] [--engine <engine>]
//   npm run engine:add -- <engine> "<the service>" --what "<what it does>" --url https://… --price <dollars> [--per call] [--payer caller|owner] [--env NAME] [--keys https://…] [--model <name>]
//   npm run engine:add -- <engine> "<the program or the code>" --what "<what it does>" --payer nobody
// What they write works at once: a tool gives back its text, an engine asks its service and words every refusal from one shared list.
// The work itself is written into the folder afterwards.
// A tool comes after its page: the command refuses until a page of `/how-it-works` tells it (`lib/own/told.mjs`).
// A name that is taken is refused before a single file is written.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { pageFirst } from '../lib/own/told.mjs'
import { readPages } from '../lib/site/pages.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const NAME = /^[a-z][a-z0-9-]{0,38}$/
const pretty = (v) => `${JSON.stringify(v, null, 2)}\n`
const sentence = (s) => `${s.trim().replace(/\s+/g, ' ').replace(/^./, (c) => c.toUpperCase()).replace(/[.!?]*$/, '')}.`
const small = (s) => s.replace(/^./, (c) => c.toLowerCase())
const text = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`

/** The words of a command: what stands alone and what stands after a flag. @param {string[]} args */
export function wordsOf(args) {
  const plain = /** @type {string[]} */ ([]), flags = /** @type {Record<string, string>} */ ({})
  for (let i = 0; i < args.length; i++) if (args[i].startsWith('--')) flags[args[i].slice(2)] = args[i + 1]?.startsWith('--') ? '' : args[++i] ?? ''; else plain.push(args[i])
  return { plain, flags }
}
const stop = (why) => { throw new Error(why) }
const english = (what, s) => { if (/[^\p{Script=Latin}\p{Script=Common}]/u.test(s)) stop(`${what} is read by the agents of other apps: write it in English`) }

/** The files of a new tool. @param {string} root @param {string[]} args @param {string} day @returns {{ files: Record<string, string>, next: string[] }} */
/** The skill by which the chat asks the same tool; its five parts are the same in every one. @param {string} skill @param {string} full @param {string} says */
const skillOf = (skill, full, says) => `---
name: ${skill}
description: >
  Work skill. ${says} Load it when the architect asks for it in the chat.
---

# ${skill}

**Process: working**

## When

The architect asks for it in the chat. An app asks the tool by itself and never comes here.

## What can be done

${says}

## What cannot be done yet

Nobody has asked for more yet. The first wish it cannot meet is written here, in the words it came in.

## The command

\`\`\`
npm run tool:ask -- ${full} '{"input":{"text":"Good morning"}}'
\`\`\`

## What to say

The answer first, in the language of whoever asked. A refusal: its “why” and what to do, in plain words.
`
export function newTool(root, args, day) {
  const { plain: [group, tool, what], flags } = wordsOf(args), at = (...p) => join(root, 'own', 'tools', ...p)
  if (!NAME.test(group ?? '') || !NAME.test(tool ?? '')) stop('npm run tool:add -- <group> <tool> "<what it does>": a name is small latin letters, digits and dashes')
  if ((what ?? '').trim().split(/\s+/).length < 3) stop('say in one sentence what the tool does: other apps choose it by these words')
  english('what a tool does', what)
  if (existsSync(at(group, tool))) stop(`own/tools/${group}/${tool} is there already`)
  const fresh = !existsSync(at(group, 'group.json')), engine = flags.engine ?? null
  if (fresh && !flags.group) stop(`the group “${group}” is new: say what it is for, --group "<one sentence>"`)
  if (flags.group) english('what a group is for', flags.group)
  if (engine !== null && !existsSync(join(root, 'own', 'engines', engine, 'engine.json'))) stop(`there is no engine “${engine}” in own/engines: npm run engine:add writes a new one`)
  const skill = flags.skill || tool
  if (!NAME.test(skill)) stop('--skill <name>: small latin letters, digits and dashes')
  if (existsSync(join(root, 'own', 'skills', skill))) stop(`own/skills/${skill} is there already: --skill <another name>`)
  const says = sentence(what), dir = `own/tools/${group}/${tool}`, row = `- [\`${tool}\`](${tool}/README.md): ${small(says)}\n`
  const files = /** @type {Record<string, string>} */ ({})
  if (fresh) {
    files[`own/tools/${group}/group.json`] = pretty({ what: sentence(flags.group) })
    files[`own/tools/${group}/README.md`] = `# ${group}\n\n${sentence(flags.group)}\n\n${row}`
  } else {
    const page = readFileSync(at(group, 'README.md'), 'utf8').replace(/\r\n/g, '\n').trimEnd()
    files[`own/tools/${group}/README.md`] = `${page}\n${/^- .*$/.test(page.split('\n').at(-1) ?? '') ? '' : '\n'}${row}`
  }
  files[`${dir}/tool.json`] = pretty({
    name: tool, what: says, version: '1.0.0', changed: day, engines: engine ? [engine] : [],
    input: { type: 'object', required: ['text'], properties: { text: { type: 'string', minLength: 1, maxLength: 2000, description: 'what the tool works on' } } },
    answer: engine ? `What ${engine} gave for the text.` : 'The text that came.', wait: 20, seats: 4,
  })
  files[`${dir}/run.mjs`] = engine
    ? `// ${says}\n/** @param {{ input: { text: string }, engine: (ask: any) => Promise<any> }} o */\nexport async function run({ input, engine }) {\n  return { result: await engine({ text: input.text }) }\n}\n`
    : `// ${says}\n/** @param {{ input: { text: string } }} o */\nexport async function run({ input }) {\n  return { text: input.text }\n}\n`
  files[`${dir}/examples.json`] = pretty([{ when: says.slice(0, -1), ask: { number: `${tool}-1`, input: { text: 'Good morning' } }, ...(engine ? {} : { answer: { text: 'Good morning' } }) }])
  files[`${dir}/README.md`] = `# ${group}/${tool}\n\n${says} What it takes and gives stands in \`tool.json\`, a request that works in \`examples.json\`.\n`
  files[`own/skills/${skill}/SKILL.md`] = skillOf(skill, `${group}/${tool}`, says)
  return {
    files,
    next: [
      `${dir}/tool.json: what the tool takes ("input") and what it gives ("answer"); then the work itself in run.mjs`,
      `npm run tool:try -- ${group}/${tool} --write: the whole road of a request without a build, its answer goes into examples.json`,
      'npm run own:version -- <the next number> "<what is new>": the apps that ask are told about it',
      `own/skills/${skill}/SKILL.md: what the chat can ask of it and what it cannot do yet`,
      'npm run own, then npm run prebuild',
    ],
  }
}

/** The files of a new engine. @param {string} root @param {string[]} args @param {string} day @returns {{ files: Record<string, string>, next: string[] }} */
export function newEngine(root, args, day) {
  const { plain: [engine, service], flags } = wordsOf(args), payer = flags.payer ?? 'caller', free = payer === 'nobody'
  if (!NAME.test(engine ?? '') || !(service ?? '').trim()) stop('npm run engine:add -- <engine> "<the service>" --what "<what it does>" …: a name is small latin letters, digits and dashes')
  if (existsSync(join(root, 'own', 'engines', engine))) stop(`own/engines/${engine} is there already`)
  if (!['caller', 'owner', 'nobody'].includes(payer)) stop('--payer is caller (whoever asks pays with its own key), owner (the owner of this element) or nobody (a program or code of this machine)')
  if ((flags.what ?? '').trim().split(/\s+/).length < 2) stop('--what "<what the service does>", one sentence')
  english('what an engine does', `${flags.what} ${service}`)
  const env = flags.env ?? `${engine.toUpperCase().replace(/-/g, '_')}_API_KEY`, dollars = Number(flags.price)
  if (!free) {
    if (!/^https:\/\/\S+$/.test(flags.url ?? '')) stop('--url https://…: the address of the service that is asked, from its own documentation')
    if (flags.price === undefined || !Number.isFinite(dollars) || dollars < 0) stop('--price 0.005 [--per call]: what one call costs in dollars, read today on the page of the service and never from memory')
    if (!/^[A-Z][A-Z0-9_]{1,63}$/.test(env)) stop('--env NAME: the name of the key in capital letters')
  }
  const says = sentence(flags.what), dir = `own/engines/${engine}`, per = flags.per || 'call'
  const pays = { caller: 'Whoever asks pays with its own key', owner: 'The owner of this element pays', nobody: 'It costs nothing' }[payer]
  const sheet = {
    name: engine, service: service.trim(), what: says, model: flags.model || null,
    ...(free ? { price: { micros: 0, per: 'call' }, payer } : { price: { micros: Math.round(dollars * 1e6), per }, payer, env, ...(flags.keys ? { keys: flags.keys } : {}) }),
    limit: 60, changed: day,
  }
  return {
    files: {
      [`${dir}/engine.json`]: pretty(sheet),
      [`${dir}/call.mjs`]: free
        ? `// ${says}\n/** @param {{ ask: any, signal: AbortSignal }} o \`ask\` is what the tool sends */\nexport async function call({ ask }) {\n  return { answer: ask }\n}\n`
        : `// ${says} \`askService\` answers or throws a refusal of the dictionary: a wrong key, an empty account, a silent service are the same words in every native element.\nimport { askService } from '../../../lib/requests/service.mjs'\n\n/** @param {{ ask: any, key: string | null, model: string | null, signal: AbortSignal }} o \`ask\` is what the tool sends: put it here into the words of the service */\nexport async function call({ ask, key, model, signal }) {\n  const r = await askService(${text(sheet.service)}, ${text(flags.url)}, {\n    method: 'POST',\n    headers: { 'content-type': 'application/json', authorization: \`Bearer \${key}\` },\n    body: JSON.stringify({ ...(model ? { model } : {}), ...ask }),\n  }, signal)\n  return { answer: await r.json() }\n}\n`,
      [`${dir}/README.md`]: `# ${engine}\n\n${sheet.service}. ${says} ${pays}${free ? '' : `: \`${env}\`${flags.keys ? `, got at ${flags.keys}` : ''}. $${dollars} per ${per}, checked on ${day}`}.\n`,
    },
    next: [
      ...(free ? [`${dir}/call.mjs: the work itself`] : [`${dir}/call.mjs: how this service wants to be asked and what of its answer is needed (its own documentation, not memory)`]),
      `"engines": ["${engine}"] in the tool.json of the tool that calls it: await engine(<what it is asked>)`,
      ...(free ? [] : [`a key to try it with: npm run ask-person -- "<why, in your person's language>" --secret ${env}${flags.keys ? ` --where ${flags.keys}` : ''}`]),
      'npm run tool:try -- <group>/<tool> --write, then npm run own',
    ],
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [kind, ...args] = process.argv.slice(2)
  try {
    // @node — the day a sheet is written, as a UTC date: no person's time zone is involved
    const { files, next } = (kind === 'engine' ? newEngine : newTool)(ROOT, args, new Date().toISOString().slice(0, 10))
    const early = kind === 'engine' ? null : pageFirst(ROOT, args.slice(0, 2).join('/'), readPages(ROOT))
    if (early) stop(early)
    for (const [f, body] of Object.entries(files)) {
      mkdirSync(dirname(join(ROOT, f)), { recursive: true })
      writeFileSync(join(ROOT, f), body)
      console.log(`  ${f}`)
    }
    console.log(`===OWN_ADDED===\nNext:\n${next.map((n, i) => `  ${i + 1}. ${n}`).join('\n')}`)
  } catch (e) { console.error(`===OWN_ADD_FAILED=== ${/** @type {any} */ (e).message}`); process.exit(1) }
}
