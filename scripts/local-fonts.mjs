// Fonts from our own server: before the build, copies the catalogue's font files into `public/fonts/` and checks that each font has them.
// With fonts from fonts.googleapis.com, a page with no internet is drawn in the system font.
// 🔒 Files come from npm packages `@fontsource*`, not from git (`public/fonts/` is in `.gitignore`). A running node downloads nothing.
// 🔒 The family name is rewritten ("Inter Variable" to "Inter"): otherwise `font-family: "Inter"` finds no rule and the system font shows silently.
// Run `node scripts/local-fonts.mjs [Next project root]`. Table: `lib/design/local-fonts.json`, catalogue: `lib/design/font-catalogue.ts`.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, rmSync } from "node:fs"
import { join, dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { createRequire } from "node:module"

const ROOT = process.argv[2] ? resolve(process.argv[2]) : join(dirname(fileURLToPath(import.meta.url)), "..")
const TABLE = join(ROOT, "lib", "design", "local-fonts.json")
const CATALOGUE = join(ROOT, "lib", "design", "font-catalogue.ts")
const OUT = join(ROOT, "public", "fonts")
const require = createRequire(join(ROOT, "package.json"))

const errors = []
const fail = (why) => errors.push(why)

if (!existsSync(TABLE)) {
  console.error(`===LOCAL_FONTS_FAILED=== the table is missing: ${TABLE}`)
  process.exit(1)
}
const { fonts } = JSON.parse(readFileSync(TABLE, "utf8"))

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })

let bytes = 0
for (const f of fonts) {
  let pkgDir
  try {
    pkgDir = dirname(require.resolve(`${f.pkg}/package.json`))
  } catch {
    fail(`${f.family}: package ${f.pkg} is not installed`)
    continue
  }
  const dir = join(OUT, f.slug)
  mkdirSync(dir, { recursive: true })
  let css = ""
  for (const name of f.css) {
    const src = join(pkgDir, name)
    if (!existsSync(src)) {
      fail(`${f.family}: the package has no ${name}`)
      continue
    }
    css += readFileSync(src, "utf8").replace(/url\(\.\/files\/([^)]+)\)/g, (_, file) => {
      const from = join(pkgDir, "files", file)
      if (!existsSync(from)) {
        fail(`${f.family}: file ${file} is missing`)
        return `url(/fonts/${f.slug}/${file})`
      }
      copyFileSync(from, join(dir, file))
      bytes += readFileSync(from).length
      return `url(/fonts/${f.slug}/${file})`
    })
  }
  css = css.replace(/font-family:\s*'[^']*'/g, `font-family: '${f.family}'`)
  writeFileSync(join(OUT, `${f.slug}.css`), css)
}

// Every file named in a stylesheet must be in place: this checks the result, not the intention.
for (const f of fonts) {
  const cssFile = join(OUT, `${f.slug}.css`)
  if (!existsSync(cssFile)) continue
  const urls = [...readFileSync(cssFile, "utf8").matchAll(/url\(\/fonts\/([^)]+)\)/g)].map((m) => m[1])
  if (!urls.length) fail(`${f.family}: no files at all in ${f.slug}.css`)
  for (const u of urls) if (!existsSync(join(OUT, u))) fail(`${f.family}: ${u} is not copied`)
}

// Every external font of the catalogue must be in the table: otherwise the owner's choice silently becomes the system font.
if (existsSync(CATALOGUE)) {
  const src = readFileSync(CATALOGUE, "utf8")
  const known = new Set(fonts.map((f) => f.family))
  const families = [...src.matchAll(/\{\s*family:\s*"([^"]+)"/g)].map((m) => m[1])
  if (!families.length) fail(`no font family found in the catalogue ${CATALOGUE}`)
  for (const fam of families) if (!known.has(fam)) fail(`catalogue: "${fam}" is not in local-fonts.json`)
  if (/fonts\.(googleapis|gstatic)\.com/.test(src)) fail("the catalogue still links to fonts.googleapis.com")
}

if (errors.length) {
  console.error(`===LOCAL_FONTS_FAILED=== errors: ${errors.length}\n  ` + errors.join("\n  "))
  process.exit(1)
}
console.log(`===LOCAL_FONTS_OK=== fonts: ${fonts.length}, KB in public/fonts: ${Math.round(bytes / 1024)}`)
