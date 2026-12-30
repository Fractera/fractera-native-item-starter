#!/usr/bin/env node
// A TOOL ASKED FROM THE CHAT: the same door, the same journal and the same refusals as for an app.
//   npm run tool:ask -- <group>/<tool> '<the request as an app sends it: {"input":{…},"tz":"Europe/Madrid"}>'
//   npm run tool:ask -- <group>/<tool> @request.json        the request lies in a file: where the shell spoils the quotes
//   npm run tool:ask -- <group>/<tool>                      what the tool takes and gives, nothing is asked
// The living server does the work, so nothing is built. A long work is waited for, its finished parts are printed as they come.
// The files of the answer are put into the machine's temporary folder, and their full paths are printed.
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { env } from './core-door.mjs'

const pause = (ms) => new Promise((ok) => setTimeout(ok, ms))

/**
 * One request at a living server, led to its end.
 * @param {{ base: string, key: string, full: string, ask?: any, tell?: (line: string) => void, longest?: number }} o `longest`: how long a long work is waited for, in ms
 * @returns {Promise<{ status: number, body: any, files: string[] }>}
 */
export async function askTool({ base, key, full, ask, tell = () => {}, longest = 30 * 60_000 }) {
  const reach = async (path, init = {}) => {
    const r = await fetch(`${base}${path}`, { ...init, headers: { 'X-Node-Key': key, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(120_000) })
    return { status: r.status, r, body: r.headers.get('content-type')?.includes('json') ? await r.json() : null }
  }
  const door = `/api/callers/node/tools/${full}`
  if (ask === undefined) return { ...(await reach(door)), files: [] }
  let { status, body } = await reach(door, { method: 'POST', body: JSON.stringify(ask) })
  const end = Date.now() + longest
  let told = 0
  while (body?.ok && ['queued', 'working'].includes(body.state) && Date.now() < end) {
    for (const item of (body.items ?? []).slice(told)) tell(`  done: ${JSON.stringify(item).slice(0, 200)}`)
    told = body.items?.length ?? 0
    await pause(1000)
    ;({ status, body } = await reach(body.look))
  }
  const files = []
  if (body?.files?.length) {
    const dir = mkdtempSync(join(tmpdir(), 'tool-ask-'))
    for (const f of body.files) {
      const r = await fetch(`${base}${f.url}`, { headers: { 'X-Node-Key': key }, signal: AbortSignal.timeout(120_000) })
      if (!r.ok) continue
      const path = join(dir, basename(f.name))
      writeFileSync(path, Buffer.from(await r.arrayBuffer()))
      files.push(path)
    }
  }
  return { status, body, files }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [full, words] = process.argv.slice(2), key = env.SETTINGS_SECRET?.trim(), port = env.PORT?.trim(), base = `http://127.0.0.1:${port}`
  const fail = (why) => { console.error(`===TOOL_ASK_FAILED=== ${why}`); process.exit(1) }
  if (!/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(full ?? '')) fail(`npm run tool:ask -- <group>/<tool> '{"input":{…}}'`)
  if (!key || !port) fail('this folder has no .env.local of a node: the element is not installed here, a tool is tried by npm run tool:try')
  let ask
  try { ask = words === undefined ? undefined : JSON.parse(words.startsWith('@') ? readFileSync(words.slice(1), 'utf8') : words) } catch (e) { fail(`the request is not JSON: ${/** @type {any} */ (e).message}`) }
  try {
    const { status, body, files } = await askTool({ base, key, full, ask, tell: (l) => console.log(l) })
    console.log(JSON.stringify(body, null, 2))
    for (const f of files) console.log(`  file: ${f}`)
    if (!body?.ok) { console.log(`===TOOL_REFUSED=== ${status} ${body?.refusal?.code ?? ''}: ${body?.refusal?.why ?? 'the server gave no reason'}`); process.exit(1) }
    if (ask === undefined) console.log(`===TOOL_SHEET=== ${full}: nothing was asked`)
    else if (['queued', 'working'].includes(body.state)) console.log(`===TOOL_WORKING=== ${body.number}: it goes on without us`)
    else console.log(`===TOOL_ANSWERED=== ${full} in ${body.ms} ms, ${body.cost?.micros ? `$${body.cost.micros / 1e6}, paid by the ${body.cost.payer}` : body.cost?.micros === null ? 'the service did not say the price' : 'free'}`)
  } catch { fail(`the server of this element does not answer at ${base}: it is off or still starting (skill element-power)`) }
}
