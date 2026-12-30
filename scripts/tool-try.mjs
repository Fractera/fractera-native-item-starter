#!/usr/bin/env node
// A TOOL IS TRIED WITHOUT A BUILD: npm run tool:try -- <group>/<tool> [which example, 1] [--write]
// The whole road of a request runs in one process, by the same code as on the server: the sheet, the key, the engine, the answer or
// the refusal. Only the HTTP server in front of it is missing.
//   --write   the answer that came goes into examples.json, so an example is a thing that happened and never an invention
// A try is paid by the owner's key and is recorded in the node's ledger of paid calls like any other.
// Its files lie in the machine's temporary folder, and their paths are printed.
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { readOwn } from '../lib/own/read.mjs'
import { keyOf, selfId } from '../lib/requests/keys.mjs'
import { createRequests } from '../lib/requests/requests.mjs'
import ledger from '../lib/usage-ledger.cjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

/**
 * @param {string} root @param {string} full `<group>/<tool>` @param {{ which?: number, paid?: (line: any) => void, key?: (who: string, sheet: any) => Promise<any> }} [o]
 * @returns {Promise<{ status: number, body: any, files: string[], file: string, examples: any[] }>}
 */
export async function tryTool(root, full, { which = 1, paid = () => {}, key = (who, sheet) => keyOf(who, sheet) } = {}) {
  const own = readOwn(root), [group, name] = full.split('/'), shelf = own.groups.find((g) => g.name === group), tool = shelf?.tools.find((t) => t.name === name)
  if (!shelf || !tool) throw new Error(`there is no own/tools/${full}: ${own.groups.length ? `there are ${own.groups.flatMap((g) => g.tools.map((t) => `${g.name}/${t.name}`)).join(', ')}` : 'this element has no tool yet, npm run tool:add writes the first'}`)
  const example = tool.examples[which - 1]
  if (!example) throw new Error(`own/${tool.dir}/examples.json has ${tool.examples.length} examples, not ${which}`)
  const code = (...p) => import(pathToFileURL(join(root, 'own', ...p)).href)
  const engines = Object.fromEntries(await Promise.all(own.engines.filter((e) => tool.sheet.engines?.includes(e.name)).map(async (e) => [e.name, { sheet: e.sheet, ...(await code(e.dir, 'call.mjs')) }])))
  const requests = createRequests({
    dir: mkdtempSync(join(tmpdir(), 'tool-try-')), self: selfId(), engines, keyOf: key, ledger: paid, log: () => {},
    groups: { [group]: { what: shelf.what, tools: { [name]: { sheet: tool.sheet, examples: tool.examples, ...(await code(tool.dir, 'run.mjs')) } } } },
  })
  let r = await requests.ask('node', group, name, example.ask ?? {})
  while (r.body.ok && ['queued', 'working'].includes(r.body.state)) {
    await new Promise((ok) => setTimeout(ok, 200))
    r = requests.look('node', r.body.number)
  }
  const files = (r.body.files ?? []).map((/** @type {any} */ f) => requests.fileOf('node', r.body.number, f.name)?.path).filter(Boolean)
  return { ...r, files, file: join(root, 'own', tool.dir, 'examples.json'), examples: tool.examples }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2), [full, which = '1'] = args.filter((a) => !a.startsWith('--'))
  try {
    if (!full?.includes('/')) throw new Error('npm run tool:try -- <group>/<tool> [which example] [--write]')
    const { status, body, files, file, examples } = await tryTool(ROOT, full, { which: Number(which), paid: (line) => ledger.record(line) })
    console.log(JSON.stringify(body, null, 2))
    for (const f of files) console.log(`  file: ${f}`)
    if (!body.ok) { console.log(`===TOOL_REFUSED=== ${status} ${body.refusal.code}`); process.exit(1) }
    if (args.includes('--write')) {
      examples[Number(which) - 1].answer = body.answer
      writeFileSync(file, `${JSON.stringify(examples, null, 2)}\n`)
    }
    console.log(`===TOOL_ANSWERED=== ${full} in ${body.ms} ms, ${body.cost.micros === null ? 'the service did not say the price' : `$${body.cost.micros / 1e6}`}${args.includes('--write') ? '; the answer stands in examples.json' : ''}`)
  } catch (e) { console.error(`===TOOL_TRY_FAILED=== ${/** @type {any} */ (e).message}`); process.exit(1) }
  process.exit(0)
}
