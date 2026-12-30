// THE TREE OF FILES ON THE PAGE «ARCHITECTURE»: every folder and every file of this element, read from the disk and never typed.
// What git ignores is left out by the patterns of `.gitignore`, without a call of git: a machine that only builds may have none.
// The words and the order of the numbered areas stand in `guide/areas.json`; a folder of `own/` that is not there takes the title of its README.
// The built server has no such folder around it, so the list is taken once, at the build (`next.config.ts`, SITE_FILES).
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { MADE_OF } from '../own/read.mjs'

const read = (file) => { try { return readFileSync(file, 'utf8') } catch { return '' } }
/** Never on a page, whatever `.gitignore` says: the history of git, the keeper of an empty folder, the settings of one machine. */
const NEVER = new Set(['.git', '.gitkeep', 'settings.local.json'])
/** The plans of a person: the folder is shown, the names in it are not. */
const PLANS = /^own\/development\/[^/]+\/(?!README\.md$)/

/** The patterns of a `.gitignore` as one question: is this path left out? The last line that fits decides, as in git. @param {string} text */
export function ignoredBy(text) {
  const rules = text.replace(/\r\n/g, '\n').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => {
    const back = l.startsWith('!'), folder = l.endsWith('/'), body = l.replace(/^!/, '').replace(/\/$/, ''), rooted = body.includes('/')
    const word = body.replace(/^\//, '').replace(/[.+^$()|[\]{}\\]/g, '\\$&').replace(/\*\*/g, '\0').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]').replace(/\0/g, '.*')
    return { back, folder, is: new RegExp(`${rooted ? '^' : '(?:^|/)'}${word}$`) }
  })
  return (path, isFolder) => rules.reduce((out, r) => ((!r.folder || isFolder) && r.is.test(path) ? !r.back : out), false)
}

/** Every file of the element, `a/b/c.ts`, and an empty folder that git keeps, `a/b/`. @param {string} root @returns {string[]} */
export function filesOn(root) {
  const out = /** @type {string[]} */ ([]), ignored = ignoredBy(read(join(root, '.gitignore')))
  const walk = (at) => {
    const here = readdirSync(join(root, at), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)), before = out.length
    for (const e of here) {
      const path = `${at}${e.name}`
      if (NEVER.has(e.name) || PLANS.test(path) || ignored(path, e.isDirectory())) continue
      if (e.isDirectory()) walk(`${path}/`)
      else if (e.isFile()) out.push(path)
    }
    if (at && out.length === before && here.some((e) => e.name === '.gitkeep' || PLANS.test(`${at}${e.name}`))) out.push(at)
  }
  walk('')
  return out
}
/** The list of the build; whoever reads the folder itself, a check or a server in work, asks the disk. @param {string} root @returns {string[]} */
const listOf = (root) => (process.env.SITE_FILES ? JSON.parse(process.env.SITE_FILES) : filesOn(root))

/** @typedef {{ at: string, words: string }} Area */
/** The numbered areas: those of `guide/areas.json` that are here, then what this element has added to `own/`. @param {string} root @param {string[]} files @returns {Area[]} */
export function areasOf(root, files = listOf(root)) {
  const known = /** @type {Area[]} */ (JSON.parse(read(join(root, 'guide', 'areas.json')) || '[]'))
  const folders = [...new Set(files.filter((f) => f.includes('/')).flatMap((f) => [f.split('/')[0], ...(/^own\/[^/]+\//.test(f) ? [f.split('/').slice(0, 2).join('/')] : [])]))]
  const here = known.filter((a) => a.at === '/' || files.some((f) => f.startsWith(`${a.at}/`)))
  const added = folders.filter((at) => !known.some((a) => a.at === at)).map((at) => ({ at, words: /^# [^\n]*?: (.+)$/m.exec(read(join(root, at, 'README.md')))?.[1].replace(/^./, (c) => c.toUpperCase()).replace(/[^.!?]$/, '$&.') ?? '' }))
  const last = here.findLastIndex((a) => a.at.startsWith('own'))
  return [...here.slice(0, last + 1), ...added.filter((a) => a.at.startsWith('own/')), ...here.slice(last + 1).filter((a) => a.at !== '/'), ...added.filter((a) => !a.at.startsWith('own/')), ...here.filter((a) => a.at === '/')]
}

/** What an empty shelf will hold: the form that `npm run tool:add` and `npm run engine:add` write. */
const FORM = {
  'own/tools': ['after your first tool', '<group>/', ...MADE_OF.group.map((f) => `  ${f}`), '  <tool>/', ...MADE_OF.tool.map((f) => `    ${f}`)],
  'own/engines': ['after your first service', '<service>/', ...MADE_OF.engine.map((f) => `  ${f}`)],
  'own/skills': ['after your first tool', '<skill>/', '  SKILL.md'],
}

/** The tree as lines of a drawing: `name/ | number | note`, two spaces a level (`filesOf` of drawings.mjs reads them). @param {string} root */
export function filesTree(root) {
  const files = listOf(root), areas = areasOf(root, files), number = (at) => { const i = areas.findIndex((a) => a.at === at); return i < 0 ? '' : String(i + 1) }
  const order = (at) => { const i = areas.findIndex((a) => a.at === at || a.at.startsWith(`${at}/`)); return i < 0 ? areas.length : i }
  const out = /** @type {string[]} */ ([]), line = (depth, name, n = '', note = '') => out.push(`${'  '.repeat(depth)}${[name, n, note].join(' | ').replace(/(?: \| )+$/, '')}`)
  const walk = (at, depth) => {
    const inside = files.filter((f) => f.startsWith(at) && f !== at).map((f) => f.slice(at.length))
    const folders = [...new Set(inside.filter((f) => f.includes('/')).map((f) => f.split('/')[0]))].sort((a, b) => order(`${at}${a}`) - order(`${at}${b}`) || (a < b ? -1 : 1))
    for (const name of folders) {
      line(depth, `${name}/`, number(`${at}${name}`), files.includes(`${at}${name}/`) || /^own\/development\/$/.test(at) ? 'names are not shown' : '')
      walk(`${at}${name}/`, depth + 1)
    }
    const [note, ...form] = (!folders.length && FORM[at.slice(0, -1)]) || []
    for (const [i, row] of (form ?? []).entries()) out.push(`${'  '.repeat(depth)}${row} | | ${i ? '-' : note}`)
    if (!at && number('/')) line(depth, 'Files beside the folders:', number('/'))
    for (const name of inside.filter((f) => f && !f.includes('/'))) line(depth, name)
  }
  walk('', 0)
  return `\`\`\`files\n${out.join('\n')}\n\`\`\``
}

/** The numbered list under the tree: the same numbers, what each area does and what it is for. @param {string} root */
export const areasList = (root) => areasOf(root).map((a, i) => `${i + 1}. ${a.at === '/' ? '' : `\`${a.at}\` `}${a.words}`).join('\n')
