#!/usr/bin/env node
// THE COMMON PART IS THE SAME IN EVERY NATIVE ELEMENT. What makes an element itself lies in own/.
// Everything else is held, file by file, against the seal of the starter.
//   node scripts/check-tree.mjs           judges this folder and names what is wrong (a check of the prebuild)
//   node scripts/check-tree.mjs --seal    writes the seal anew: in the starter alone, by the last writer of the prebuild. An element gets its seal with an update, together with the files.
// An exception is a line of own/tree-exceptions.json, a file made only when one is needed: { "file", "why", "words": the owner's own, "day" }.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SEAL = 'scripts/tree.seal.json'
const EXCEPTIONS = 'own/tree-exceptions.json'
const PASSPORT = 'OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json'
/** Lines of the passport that the node shows to its person as they are written, in the menu, the header and the Pult: they speak the person's language. */
const SHOWN = /^\s*"(?:name|shortDescription|longDescription)": /

/** The element's places, a closed list. `free`: any content (its own check reads it). `new`: a new file is welcome, a file of the starter stays as it is. */
export const PLACES = [
  { at: /^own\//, kind: 'free' },
  { at: /^README\.md$/, kind: 'free' },
  { at: /^(APP-CONFIG\/app-config|DESIGN-CONFIG\/design-config|OWN-SERVICE-PROPS\/[A-Z0-9-]+|TASK-REPORT|skills-lock|package-lock)\.json$/, kind: 'free' },
  { at: /^public\/(icons|images)\//, kind: 'free' },
  { at: /^package\.json$/, kind: 'package' },
  { at: /^tsconfig\.json$/, kind: 'types' },
  { at: /^components\/ui\/[a-z0-9-]+\.tsx$/, kind: 'new' },
  { at: /^\.claude\/skills\/[^/]+\/./, kind: 'new' },
]
const placeOf = (f) => PLACES.find((p) => p.at.test(f))?.kind ?? null

const CLOSED = /^export (const dynamic = "force-dynamic"|function (GET|POST|PUT|PATCH|DELETE)\(\) \{ return refuse\("closed"\) \})$/
const MODEL = /\b(?:gpt-(?:\d|image|realtime|oss)[\w.-]*|o[134]-(?:mini|pro|preview)[\w.-]*|claude-(?:opus|sonnet|haiku|fable|instant|\d)[\w.-]*|gemini-\d[\w.-]*|whisper-\d[\w.-]*|dall-e-\d|imagen-\d[\w.-]*|veo-\d[\w.-]*|sora-\d[\w.-]*|eleven_[a-z0-9_]+|text-embedding-[\w.-]+|deepseek-[a-z][\w.-]*|mistral-[a-z]+[\w.-]*|llama-?\d[\w.-]*|flux[.-][\w.-]+|grok-\d[\w.-]*)\b/i
const OTHER_LETTERS = /[\p{L}--[\p{Script=Latin}\p{Script=Greek}]]/v
const DICTIONARY = /(^|\/)(\[(lang|locale)\]|i18n|locales?|translations?|dictionar(y|ies))(\/|\.|$)|\/(ar|bg|cs|da|de|el|en|es|fa|fi|fr|he|hi|hu|id|it|ja|ko|nl|no|pl|pt|ro|ru|sv|th|tr|uk|vi|zh)\.(json|tsx?|m?js|md)$/i
/** Where another language is lawful: the words of a person, the trigger words of a skill, a check or a sample that reads a person's language. */
const ANY_LANGUAGE = /^own\/(development|skills)\/|^own\/(INSTRUCTION\.md|tree-exceptions\.json)$|^\.(claude|github)\/|\.test\.mjs$|^(CLAUDE\.md|scripts\/(calendar|check-two-places)\.mjs|lib\/a2a\/guard\.mjs|lib\/cron\/telegram\.ts)$/
/** The documents of the work, the history of versions and what is written by `npm run own` may name a model. */
const ANY_MODEL = /^own\/(engines|development|versions)\/|^own\/index\.mjs$/
const PUBLIC = /^(app|components|guide|own|lib\/site)\//
const PICTURE = /\.(png|jpe?g|webp|gif|avif|ico|woff2?|wav|mp3|mp4|pdf|zip)$/i

/** The hash of a file; a text has the same one on Windows. @param {Buffer} bytes */
export function hashOf(bytes) {
  const body = bytes.includes(0) ? bytes : Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n'))
  return createHash('sha256').update(body).digest('hex').slice(0, 16)
}
const parsed = (bytes) => { try { return JSON.parse(String(bytes)) } catch { return null } }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/** @typedef {{ files: Record<string, string>, scripts: Record<string, string>, packages: Record<string, string>, types: any }} Seal */

/** The seal of the starter. @param {{ files: string[], read: (f: string) => Buffer | null }} o @returns {Seal} */
export function sealOf({ files, read }) {
  const pack = parsed(read('package.json')) ?? {}, kept = {}
  for (const f of [...files].sort()) {
    const bytes = f !== SEAL && [null, 'new'].includes(placeOf(f)) ? read(f) : null
    if (bytes) kept[f] = hashOf(bytes)
  }
  return { files: kept, scripts: pack.scripts ?? {}, packages: { ...pack.dependencies, ...pack.devDependencies, ...pack.optionalDependencies }, types: parsed(read('tsconfig.json'))?.compilerOptions ?? null }
}

/**
 * What is wrong with a folder, in words that say what to do. Nothing is wrong: an empty list.
 * @param {{ files: string[], read: (f: string) => Buffer | null, seal: Seal | null, starter?: boolean, whole?: boolean }} o `whole: false`: the list of files is not known, the seal alone is held
 * @returns {string[]}
 */
export function treeWrong({ files, read, seal, starter = false, whole = true }) {
  const wrong = /** @type {{ file: string, what: string }[]} */ ([]), say = (file, what) => wrong.push({ file, what })
  if (!seal?.files) return [`${SEAL} is missing: it comes with an update of the starter, whole`]
  const here = files.filter((f) => read(f) !== null), has = new Set(here)

  if (!starter) {
    for (const [f, hash] of Object.entries(seal.files)) {
      const bytes = read(f)
      if (!bytes) say(f, 'is gone, and every native element has it: git checkout it from the last update')
      else if (hashOf(bytes) !== hash) say(f, 'is changed, and it is the same in every native element: put it back, what is yours lies in own/')
    }
    const pack = parsed(read('package.json')) ?? {}, packages = { ...pack.dependencies, ...pack.devDependencies, ...pack.optionalDependencies }
    for (const [name, line] of Object.entries(seal.scripts)) if (pack.scripts?.[name] !== line) say('package.json', `the command “${name}” is the starter's and must read: ${line}`)
    for (const [name, range] of Object.entries(seal.packages)) if (packages[name] !== range) say('package.json', `the package “${name}” is the starter's and must be ${range}`)
    if (seal.types && !same(parsed(read('tsconfig.json'))?.compilerOptions, seal.types)) say('tsconfig.json', 'its compilerOptions are the same in every native element')
    if (whole) for (const f of here) if (f !== SEAL && !(f in seal.files) && placeOf(f) === null) say(f, 'is a file nobody knows here: its place is in own/')
  }

  // The starter is empty: a sample in it is a thing every new element would have to delete.
  if (starter) for (const at of new Set(here.map((f) => f.match(/^own\/(?:tools|engines|skills)\/[^/]+(?=\/)/)?.[0]).filter(Boolean))) say(String(at), 'stands in the starter, and the starter is empty: a tool, an engine and a skill are born in the element that needs them')

  const forks = new Map()
  for (const f of here) {
    const parts = f.split('/'), dirs = parts.slice(0, -1)
    if (dirs.every((d) => !d.startsWith('.') || d === '.claude') && !here.some((s) => s.endsWith('/SKILL.md') && f.startsWith(s.slice(0, -8)))) for (let i = 0; i < dirs.length; i++) {
      const at = dirs.slice(0, i).join('/')
      forks.set(at, (forks.get(at) ?? new Set()).add(dirs[i]))
    }
    if (PUBLIC.test(f) && DICTIONARY.test(f)) say(f, 'looks like a dictionary or a page for a language: a native element speaks English alone, a person hears their own language from their own agent')
    if (/^app\/api\/network\/.*\/route\.ts$/.test(f)) {
      const code = String(read(f)).split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('//'))
      if (!code.every((l) => l === 'import { refuse } from "@/lib/requests/door"' || CLOSED.test(l))) say(f, 'the branch for agents of other nodes is closed from birth: every door of it answers refuse("closed") and nothing else')
    }
    if (PICTURE.test(f)) continue
    const text = String(read(f)), lines = text.split('\n')
    if (!ANY_LANGUAGE.test(f)) { const i = lines.findIndex((l) => OTHER_LETTERS.test(l) && !(f === PASSPORT && SHOWN.test(l))); if (i >= 0) say(`${f}:${i + 1}`, `is not in English: “${lines[i].trim().slice(0, 60)}”`) }
    if (PUBLIC.test(f) && !ANY_MODEL.test(f)) { const i = lines.findIndex((l) => MODEL.test(l)); if (i >= 0) say(`${f}:${i + 1}`, `names the model ${lines[i].match(MODEL)?.[0]}: a model is named in own/engines/<engine>/engine.json alone, so that changing it changes one line`) }
  }
  for (const [at, dirs] of forks) if (dirs.size > 1 && !has.has(at ? `${at}/README.md` : 'README.md')) say(at || '.', `forks into ${dirs.size} folders and has no README.md: whoever comes here must see where each road leads`)

  const list = has.has(EXCEPTIONS) ? parsed(read(EXCEPTIONS)) : []
  if (!Array.isArray(list)) return [`${EXCEPTIONS} is not a list`]
  for (const x of list) if (!(x?.file && x.why && x.words && /^\d{4}-\d{2}-\d{2}$/.test(x.day ?? ''))) say(EXCEPTIONS, `a line wants “file”, “why”, “words” (the owner's own) and “day”: ${JSON.stringify(x).slice(0, 80)}`)
  const lawful = new Set(list.filter((x) => x?.words && x.why).map((x) => x.file))
  return wrong.filter((w) => !lawful.has(w.file.replace(/:\d+$/, ''))).map((w) => `${w.file} ${w.what}`)
}

/**
 * The files of a folder as git sees them; without git nobody knows which file is whose, and only the seal is held. A newborn lies inside the
 * repository of its node, which leaves the folder out: git answers there with an empty list and no error, and that is no git of its own either.
 * @param {string} root
 */
export function filesOf(root) {
  const none = { files: null, whole: false }
  try {
    const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: root, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, maxBuffer: 1 << 26 }).toString().split('\0').filter(Boolean)
    return files.length ? { files, whole: true } : none
  } catch { return none }
}
/** A folder on the disk, read once. @param {string} root */
export function reader(root) {
  const kept = new Map()
  return (f) => { if (!kept.has(f)) { const p = join(root, f); kept.set(f, existsSync(p) ? readFileSync(p) : null) } return kept.get(f) }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const read = reader(ROOT), { files, whole } = filesOf(ROOT), starter = parsed(read(PASSPORT))?.id === 'item'
  if (process.argv.includes('--seal')) {
    if (!starter || !files) { if (starter) console.log('no git here: the seal stays as it is'); process.exit(0) }
    const text = `${JSON.stringify(sealOf({ files, read }), null, 1)}\n`
    if (String(read(SEAL) ?? '').replace(/\r\n/g, '\n') !== text) writeFileSync(join(ROOT, SEAL), text)
    process.exit(0)
  }
  const seal = parsed(read(SEAL)), wrong = treeWrong({ files: files ?? Object.keys(seal?.files ?? {}), read, seal, starter, whole })
  for (const w of wrong) console.error(`  ✗ ${w}`)
  console.log(wrong.length ? `===TREE_FAILED=== ${wrong.length}` : `===TREE_OK=== ${Object.keys(seal.files).length} files of the common part${starter ? ' (this is the starter: it writes the seal)' : ''}`)
  process.exit(wrong.length ? 1 : 0)
}
