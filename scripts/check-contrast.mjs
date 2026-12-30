// CAN EVERY WORD BE READ? The colours of the theme (config/design/*.css) with this element's own design on top (DESIGN-CONFIG), pair by
// pair; then every text of the code that is drawn thinner (`text-foreground/85`) or on a tint (`bg-tone-reach/12`). The measure is WCAG AA,
// 4.5 to 1. `npm run check:contrast`; `unreadable()` is asked by `npm run prototype -- done` too, before a look is shown to a person.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const LEAST = 4.5
const read = (f) => { try { return readFileSync(f, 'utf8') } catch { return '' } }
const bent = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)
const straight = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)

/** #abc, #aabbcc, rgb(), hsl(), oklch() as three parts from 0 to 1; null for a colour this check cannot read. @param {unknown} value */
export function rgbOf(value) {
  const v = String(value).trim().toLowerCase(), hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(v)?.[1]
  if (hex) return (hex.length === 3 ? [...hex].map((c) => c + c) : /** @type {string[]} */ (hex.match(/../g))).map((c) => parseInt(c, 16) / 255)
  const [, name, inside] = /^(rgb|hsl|oklch)a?\(([^/)]+)/.exec(v) ?? []
  const [a, b, c] = (inside ?? '').split(/[\s,]+/).filter(Boolean).map((x) => parseFloat(x) / (x.endsWith('%') ? 100 : 1))
  if (!name || ![a, b, c].every(Number.isFinite)) return null
  if (name === 'rgb') return [a, b, c].map((x) => (inside.includes('%') ? x : x / 255))
  if (name === 'hsl') return [0, 8, 4].map((k) => { const s = (k + a / 30) % 12; return c - b * Math.min(c, 1 - c) * Math.max(-1, Math.min(s - 3, 9 - s, 1)) })
  const x = b * Math.cos((c * Math.PI) / 180), y = b * Math.sin((c * Math.PI) / 180)
  const l = (a + 0.3963377774 * x + 0.2158037573 * y) ** 3, m = (a - 0.1055613458 * x - 0.0638541728 * y) ** 3, s = (a - 0.0894841775 * x - 1.291485548 * y) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((p) => bent(Math.min(1, Math.max(0, p))))
}
const light = (rgb) => { const [r, g, b] = rgb.map(straight); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
const over = (top, share, under) => top.map((c, i) => c * share + under[i] * (1 - share))

const PAPERS = ['background', 'card'], INKS = ['foreground', 'muted-foreground', 'destructive', 'tone-reach', 'tone-access', 'tone-data', 'tone-code']
const PAIRED = ['primary', 'secondary', 'accent', 'destructive', 'muted', 'card', 'popover', 'sidebar', 'sidebar-primary', 'sidebar-accent']
const PAIRS = [...INKS.flatMap((t) => PAPERS.map((p) => [t, p])), ...PAIRED.map((g) => [`${g}-foreground`, g])]

const theme = () => {
  const dir = join(ROOT, 'config', 'design')
  return Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.css')).flatMap((f) => [...read(join(dir, f)).matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)]).map((m) => [m[1], m[2].trim()]))
}
/** The colours as the site draws them: a colour with a word on it gets that word black or white by itself (lib/design-css.ts). */
function drawn(own) {
  const all = { ...theme(), ...own }
  for (const [role, v] of Object.entries(own)) { const rgb = rgbOf(v); if (rgb && PAIRED.includes(role) && !role.startsWith('sidebar')) all[`${role}-foreground`] = light(rgb) > 0.6 ? 'oklch(0.145 0 0)' : 'oklch(0.985 0 0)' }
  return Object.fromEntries(Object.entries(all).map(([k, v]) => [k, rgbOf(v)]).filter(([, v]) => v))
}
/** The pairs of a design in which a word is lost. @param {Record<string, string>} own the colours of the element or of a prototype */
export function unreadable(own) {
  const c = drawn(own)
  return PAIRS.filter(([ink, paper]) => c[ink] && c[paper] && contrast(c[ink], c[paper]) < LEAST).map(([ink, paper]) => `${ink} on ${paper} is ${contrast(c[ink], c[paper]).toFixed(2)} to 1, a word needs ${LEAST}`)
}
/** The same for a line of classes: a thinner ink, a tinted paper. @param {string} words @param {Record<string, number[]>} c */
function lostIn(words, c) {
  const of = (kind) => words.split(/\s+/).map((w) => new RegExp(`^${kind}-([a-z-]+?)(?:/(\\d+))?$`).exec(w)).filter((m) => m && c[m[1]]).map((m) => ({ name: /** @type {any} */ (m)[0], rgb: c[/** @type {any} */ (m)[1]], share: Number(m?.[2] ?? 100) / 100 }))
  const [ink] = of('text'), [paper] = of('bg')
  if (!ink || (ink.share === 1 && !paper)) return []
  const under = ink.name.includes('sidebar') ? ['sidebar'] : PAPERS
  return under.flatMap((p) => { const ground = paper ? over(paper.rgb, paper.share, c[p]) : c[p], r = contrast(over(ink.rgb, ink.share, ground), ground); return r < LEAST ? [`${ink.name}${paper ? ` on ${paper.name}` : ''} over ${p} is ${r.toFixed(2)} to 1`] : [] })
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const own = JSON.parse(read(join(ROOT, 'DESIGN-CONFIG', 'design-config.json')) || '{}').colors?.light ?? {}, c = drawn(own), wrong = unreadable(own)
  const walk = (dir) => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : [])) : [])
  for (const f of ['app', 'components'].flatMap((d) => walk(join(ROOT, d)))) read(f).split('\n').forEach((l, i) => {
    for (const m of l.matchAll(/(["'`])((?:(?!\1).)*)\1/g)) for (const w of lostIn(m[2], c)) wrong.push(`${relative(ROOT, f).split(sep).join('/')}:${i + 1}: ${w}`)
  })
  for (const w of wrong) console.error(`  ✗ ${w}`)
  console.log(wrong.length ? `===CONTRAST_FAILED=== ${wrong.length}` : `===CONTRAST_OK=== ${PAIRS.length} pairs`)
  process.exit(wrong.length ? 1 : 0)
}
