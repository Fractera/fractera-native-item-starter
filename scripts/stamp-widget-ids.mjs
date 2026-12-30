// EVERY CONTAINER OF THE SITE HAS AN ADDRESS, `data-block`. The architect points at a place in the preview of the core, the core names it by
// this address, and the agent finds it: `git grep 'data-block="k3f9a"'`.
//
//   npm run widgets:ids                  gives an address to every container that has none; an address that is there is never changed
//   node scripts/stamp-widget-ids.mjs    the check before every build: a container without an address is red
//
// It reads every screen of `app` and of `components`. Two folders stand outside: `components/ui` is a library (whoever uses a piece of it gives
// the address), `components/block-highlight` is the frame itself. A block of a Markdown page is named by its first words, `blockOf` of
// `lib/site/pages.mjs`: the words are found in the file of the page.
import { randomBytes } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUTSIDE = ['components/ui/', 'components/block-highlight/']
const CONTAINERS = new Set([
  'section', 'header', 'footer', 'main', 'article', 'aside', 'nav', 'div', 'form', 'figure', 'figcaption', 'blockquote', 'pre',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ol', 'ul', 'li', 'dl', 'dt', 'dd', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
  // pieces of `components/ui` that hand their attributes on to the element they draw: a new one needs its name here
  'H1', 'H2', 'H3', 'H4', 'P', 'Lead', 'Small', 'Eyebrow', 'Table', 'TableRow', 'DialogContent', 'DialogHeader',
])
/** The core reads a link to a block as `#block=` and letters or digits: with any other sign the rest of the address is lost. */
const ADDRESS = /^[a-z0-9]+$/

function screens(root, dir, out = []) {
  if (!existsSync(join(root, dir))) return out
  for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
    const file = `${dir}/${e.name}`
    if (e.isDirectory()) screens(root, file, out)
    else if (e.name.endsWith('.tsx') && !OUTSIDE.some((o) => file.startsWith(o))) out.push(file)
  }
  return out
}

/** Every container of one screen: where its address goes and the address it has. @param {string} text */
export function containersOf(text) {
  const sf = ts.createSourceFile('screen.tsx', text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX), out = []
  const see = (node) => {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ts.isIdentifier(node.tagName) && CONTAINERS.has(node.tagName.text)) {
      const mark = node.attributes.properties.find((a) => ts.isJsxAttribute(a) && a.name.getText(sf) === 'data-block')
      const said = mark?.initializer && ts.isStringLiteral(mark.initializer) ? mark.initializer.text : null
      out.push({ tag: node.tagName.text, at: node.tagName.end, line: sf.getLineAndCharacterOfPosition(node.tagName.getStart(sf)).line + 1, has: Boolean(mark), said })
    }
    ts.forEachChild(node, see)
  }
  see(sf)
  return out
}

function newAddress(taken) {
  const letters = 'abcdefghijklmnopqrstuvwxyz0123456789'
  for (;;) {
    const b = randomBytes(5), id = letters[b[0] % 26] + [...b.slice(1)].map((x) => letters[x % 36]).join('')
    if (!taken.has(id)) { taken.add(id); return id }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = ['app', 'components'].flatMap((d) => screens(ROOT, d)).map((f) => f.split(sep).join('/'))
  const taken = new Set(), wrong = []
  for (const f of files) for (const c of containersOf(readFileSync(join(ROOT, f), 'utf8'))) if (c.said) taken.add(c.said)
  for (const file of files) {
    const text = readFileSync(join(ROOT, file), 'utf8'), all = containersOf(text), none = all.filter((c) => !c.has)
    for (const c of all) if (c.said !== null && !ADDRESS.test(c.said)) wrong.push(`${file}:${c.line} <${c.tag}> the address «${c.said}»: letters and digits alone, the core reads nothing else`)
    if (!none.length) continue
    if (!process.argv.includes('--fix')) { wrong.push(...none.map((c) => `${file}:${c.line} <${c.tag}> has no data-block`)); continue }
    let out = text
    for (const c of none.sort((a, b) => b.at - a.at)) out = `${out.slice(0, c.at)} data-block="${newAddress(taken)}"${out.slice(c.at)}`
    writeFileSync(join(ROOT, file), out)
    console.log(`  ${relative(ROOT, join(ROOT, file))}: ${none.length} new`)
  }
  if (wrong.length) { console.log(`Containers without a right address (${wrong.length}), npm run widgets:ids gives one:\n${wrong.map((w) => `  ${w}`).join('\n')}`); process.exit(1) }
  console.log(`stamp-widget-ids: ${files.length} screens, every container has an address`)
}
