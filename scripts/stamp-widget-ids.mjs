// Highlight addresses in widget code: the highlight in Preview outlines an element by its `data-block`. A widget is code, so it needs its own.
// Data pages get one from the `page-body` factory (`bid` in the data JSON). A widget bypasses that factory.
// 🔒 After you write or rewrite a widget, run `npm run widgets:ids`. It adds `data-block="<letter + 4 base36>"` to containers that have none.
// Existing addresses never change, so a copied one stays valid. Without `--fix` this is the `prebuild` guard: a missing address fails the build.
// Find a copied address with `git grep 'data-block="k3f9a"' components/`. Inside `.map()` all repeats share one: it names a place in code.
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative, sep, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomBytes } from 'node:crypto'
import ts from 'typescript'

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const FIX = process.argv.includes('--fix')
const CONTAINERS = new Set([
  'section', 'header', 'footer', 'main', 'article', 'aside', 'nav', 'div', 'ol', 'ul', 'li',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'figure', 'blockquote', 'form', 'table',
  // Container components of `components/ui` and typography pass `...props` to their DOM element, so `data-block` reaches the page.
  // A new container component needs its line here.
  'Card', 'CardHeader', 'CardContent', 'CardFooter', 'Accordion', 'AccordionItem', 'Alert', 'FieldSet', 'FieldGroup', 'Field',
  'Collapsible', 'CollapsibleContent', 'ScrollArea', 'EmptyState', 'ButtonGroup', 'Table', 'Tabs', 'TabsContent',
  'H1', 'H2', 'H3', 'H4', 'P', 'Lead',
  // Table rows and cells, definition lists, the figure caption and typography that passes its props to its DOM element. "Blocks" has the same list.
  'dl', 'dt', 'dd', 'thead', 'tbody', 'tr', 'th', 'td', 'figcaption',
  'H5', 'Small', 'Eyebrow', 'Badge',
])
const rel = (p) => relative(ROOT, p).split(sep).join('/')

function files(dir, ext, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) files(p, ext, out)
    else if (name.endsWith(ext)) out.push(p)
  }
  return out
}

// Under the procedure: everything drawn by code, not data. That is each widget (`<branch>/_widgets/{static|dynamic}/<widget-…>/`),
// each tool (`_tools/tool-*/`) and each file of `components/` that they reach by import (shared parts of the element inside a widget).
// shadcn (`components/ui`), vendor AI elements (`components/ai-elements`) and the `AppDialog` window (`components/dialog`) are a library.
// The library is outside the procedure: whoever calls it sets the address.
const dirs = []
const findWidgets = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (!statSync(p).isDirectory()) continue
    if (name === '_widgets') {
      for (const kind of ['static', 'dynamic']) {
        const k = join(p, kind)
        if (existsSync(k)) for (const w of readdirSync(k)) if (statSync(join(k, w)).isDirectory()) dirs.push(join(k, w))
      }
    } else findWidgets(p)
  }
}
findWidgets(join(ROOT, 'app'))
const TOOLS = join(ROOT, '_tools')
if (existsSync(TOOLS)) for (const t of readdirSync(TOOLS)) if (t.startsWith('tool-') && statSync(join(TOOLS, t)).isDirectory()) dirs.push(join(TOOLS, t))

const LIBRARY = ['ui', 'ai-elements', 'dialog'].map((d) => join(ROOT, 'components', d) + sep)
const isLibrary = (p) => LIBRARY.some((l) => p.startsWith(l))
const extraFiles = new Set()
// A widget can reach editors in its branch's `_components` by a relative import.
// So a branch's shared part (`app/**/_components/`) that a widget reaches is under the procedure too.
const isBranchShared = (p) => p.startsWith(join(ROOT, 'app') + sep) && p.split(sep).includes('_components')
function resolveImport(from, spec) {
  let base = null
  if (spec.startsWith('@/components/')) base = join(ROOT, spec.slice(2))
  else if (spec.startsWith('.')) base = join(dirname(from), spec)
  if (!base) return null
  for (const c of [base + '.tsx', base + '.ts', join(base, 'index.tsx'), join(base, 'index.ts')]) if (existsSync(c) && statSync(c).isFile()) return c
  return null
}
function follow(file, seen = new Set()) {
  if (seen.has(file)) return
  seen.add(file)
  for (const m of readFileSync(file, 'utf8').matchAll(/from\s+['"]([^'"]+)['"]/g)) {
    const r = resolveImport(file, m[1])
    if (!r || isLibrary(r) || !(r.startsWith(join(ROOT, 'components') + sep) || isBranchShared(r))) continue
    if (r.endsWith('.tsx')) extraFiles.add(r)
    follow(r, seen)
  }
}
for (const d of dirs) for (const f of files(d, '.tsx')) follow(f)
// Every section in `components/sections/` is under the procedure, even if no widget imports it.
const BLOCK_DIR = join(ROOT, 'components', 'sections')
if (existsSync(BLOCK_DIR)) for (const f of files(BLOCK_DIR, '.tsx')) { extraFiles.add(f); follow(f) }
// A design prototype's own sections (`prototypes/_pages/<id>/sections/`) become the element's sections once the prototype is pinned,
// so they are under the procedure from their first line. The prototypes' archive holds no code.
const PROTOTYPES = join(ROOT, 'app', '[lang]', '(protectedLayer)', 'prototypes', '_pages')
if (existsSync(PROTOTYPES)) for (const p of readdirSync(PROTOTYPES)) { const d = join(PROTOTYPES, p, 'sections'); if (existsSync(d)) for (const f of files(d, '.tsx')) { extraFiles.add(f); follow(f) } }


// Taken addresses across the whole DOM of the site: the `bid` of data and those already in code.
const taken = new Set()
for (const f of files(join(ROOT, 'app'), '.json')) for (const m of readFileSync(f, 'utf8').matchAll(/"bid":\s*"([a-z0-9]+)"/g)) taken.add(m[1])
for (const root of ['components', 'app', '_tools'].filter((r) => existsSync(join(ROOT, r)))) for (const f of files(join(ROOT, root), '.tsx')) for (const m of readFileSync(f, 'utf8').matchAll(/data-block="([a-z0-9]+)"/g)) taken.add(m[1])

function newId() {
  const a = 'abcdefghijklmnopqrstuvwxyz0123456789'
  for (;;) {
    const b = randomBytes(5)
    let id = a[b[0] % 26]
    for (let i = 1; i < 5; i++) id += a[b[i] % 36]
    if (!taken.has(id)) { taken.add(id); return id }
  }
}

const missing = []
let stamped = 0
const targets = [...new Set([...dirs.flatMap((d) => files(d, '.tsx')), ...extraFiles])]
{
  for (const file of targets) {
    const text = readFileSync(file, 'utf8')
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    const spots = []
    const visit = (node) => {
      if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ts.isIdentifier(node.tagName) && CONTAINERS.has(node.tagName.text)) {
        const has = node.attributes.properties.some((a) => ts.isJsxAttribute(a) && a.name.getText(sf) === 'data-block')
        if (!has) {
          const { line } = sf.getLineAndCharacterOfPosition(node.tagName.getStart(sf))
          spots.push({ at: node.tagName.end, where: `${rel(file)}:${line + 1} <${node.tagName.text}>` })
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(sf)
    if (!spots.length) continue
    if (!FIX) { missing.push(...spots.map((s) => s.where)); continue }
    let out = text
    for (const s of spots.sort((a, b) => b.at - a.at)) out = `${out.slice(0, s.at)} data-block="${newId()}"${out.slice(s.at)}`
    writeFileSync(file, out)
    stamped += spots.length
    console.log(`  ${rel(file)}: +${spots.length}`)
  }
}

if (missing.length) {
  for (const m of missing) console.error(`  ${m}`)
  console.error(`===WIDGET_IDS_FAILED=== containers without a highlight address: ${missing.length}. Add them: npm run widgets:ids`)
  process.exit(1)
}
console.log(`===WIDGET_IDS_OK===${stamped ? ` addresses added: ${stamped}` : ''} every widget and tool container (folders: ${dirs.length}, shared files: ${extraFiles.size}) has data-block`)
