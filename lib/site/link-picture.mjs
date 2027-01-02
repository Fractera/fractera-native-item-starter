// THE PICTURE OF A LINK: what a messenger or a search shows beside the address of a page, 1200 × 630, at `<page>/snippet.png`. On the left
// the name, the heading, the answer, the button and a few ticks; on the right the cover of the site (the home), or a drawing: the steps of
// the road this page is about, or who meets whom. No model draws it and nobody keeps it: it is made from the page's own words when the page is built.
// 🔒 The letters are turned into outlines (satori), so a server without fonts draws the same picture; satori reads `.woff`, never `.woff2`.
// 🔒 A line is balanced only in a block: in a flex box satori leaves one word alone on the last line.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import satori from 'satori'
import sharp from 'sharp'
import { ROAD } from './road.mjs'

export const WIDTH = 1200
export const HEIGHT = 630
const THEME = join('config', 'design', 'design-guide-001.css')

/** The colours of the site: the theme it was born with, and over it what the element's own design has chosen. */
export function themeColors(root) {
  const colors = Object.fromEntries([...readFileSync(join(root, THEME), 'utf8').matchAll(/(--[a-z0-9-]+):\s*(#[0-9a-f]{3,8})\s*;/gi)].map((m) => [m[1], m[2]]))
  let own = {}
  try { own = JSON.parse(readFileSync(join(root, 'DESIGN-CONFIG', 'design-config.json'), 'utf8')).colors?.light ?? {} } catch { /* the element has no design of its own */ }
  for (const [role, value] of Object.entries(own)) if (typeof value === 'string' && value.startsWith('#')) colors[`--${role}`] = value
  return colors
}

let letters = null
function fonts(root) {
  return (letters ??= [400, 600].flatMap((weight) => ['latin', 'latin-ext'].map((set) => ({
    name: set, weight, style: 'normal',
    data: readFileSync(join(root, 'node_modules', '@fontsource', 'source-serif-4', 'files', `source-serif-4-${set}-${weight}-normal.woff`)),
  }))))
}

const el = (type, props, children) => ({ type, props: { ...props, children } })
const div = (style, children) => el('div', { style: { display: 'flex', boxSizing: 'border-box', ...style } }, children)
const block = (style, text) => el('div', { style: { display: 'block', ...style } }, text)
const size = (text) => (text.length <= 22 ? 66 : text.length <= 40 ? 58 : text.length <= 60 ? 50 : 43)

/** The road of a request from the top to the bottom, the steps of this page in their colours. */
function roadDrawing(c, road) {
  return div({ flexDirection: 'column' }, ROAD.flatMap((step, i) => {
    const here = road.includes(i + 1), tone = `--tone-${step.tone}`, name = step.name[0].toUpperCase() + step.name.slice(1)
    const row = div({ alignItems: 'center', height: 50 }, [
      div({ width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', fontSize: 25, fontWeight: 600, border: `2px solid ${here ? c[tone] : c['--input']}`, background: here ? c[tone] : c['--card'], color: here ? '#ffffff' : c['--muted-foreground'] }, String(i + 1)),
      div({ marginLeft: 22, fontSize: 28, fontWeight: here ? 600 : 400, color: here ? c['--foreground'] : c['--muted-foreground'] }, name),
    ])
    return i ? [div({ width: 2, height: 24, marginLeft: 24, background: c['--input'] }, []), row] : [row]
  }))
}

/** Who meets whom: the first column above, the hub in the middle, the last column below. */
function fanDrawing(c, [above = [], [hub = ''] = [], below = []]) {
  const W = 456, wide = 142, gap = (W - 3 * wide) / 2, at = (i, n) => (W - n * wide - (n - 1) * gap) / 2 + i * (wide + gap)
  const box = (tone, y) => (text, i, all) => div({ position: 'absolute', left: at(i, all.length), top: y, width: wide, height: 78, borderRadius: 14, border: `2px solid ${c[tone]}`, background: c['--card'], alignItems: 'center', justifyContent: 'center', padding: '0 8px' },
    block({ fontSize: /\S{11}/.test(text) ? 19 : 22, fontWeight: 600, lineHeight: 1.16, textAlign: 'center', color: c[tone] }, text))
  const line = (x, from, to) => el('path', { d: `M ${x} ${from} C ${x} ${(from + to) / 2}, ${W / 2} ${(from + to) / 2}, ${W / 2} ${to}`, stroke: c['--input'], strokeWidth: 3, fill: 'none' })
  const middle = (i, n) => at(i, n) + wide / 2, top = above.slice(0, 3), low = below.slice(0, 3)
  return div({ position: 'relative', width: W, height: 424 }, [
    el('svg', { width: W, height: 424, viewBox: `0 0 ${W} 424`, style: { position: 'absolute', left: 0, top: 0 } }, [
      ...top.map((_, i) => line(middle(i, top.length), 78, 164)), ...low.map((_, i) => line(middle(i, low.length), 346, 260)),
    ]),
    ...top.map(box('--tone-reach', 0)),
    div({ position: 'absolute', left: (W - 250) / 2, top: 164, width: 250, height: 96, borderRadius: 16, background: c['--tone-access'], color: '#ffffff', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 600 }, hub),
    ...low.map(box('--tone-data', 346)),
  ])
}

/** The cover on the ground of the picture, whole and on the right: its paper becomes the paper of the site, and its edges go out with no line. */
async function coverOn(ground, file) {
  const wide = 830, high = Math.round((wide * 9) / 16), left = WIDTH - wide, top = Math.round((HEIGHT - high) / 2)
  const fade = (id, turn, stops) => `<linearGradient id="${id}" ${turn}>${stops.map(([at, seen]) => `<stop offset="${at}" stop-color="#fff" stop-opacity="${seen}"/>`).join('')}</linearGradient>`
  const edge = (...g) => Buffer.from(`<svg width="${wide}" height="${high}"><defs>${fade('g', ...g)}</defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`)
  // The paper is lifted to white, so that laid over the ground it leaves only the drawing.
  // 🔒 By its bytes and never by its name: sharp remembers a name, and a new cover under the old name came out as the old drawing.
  const drawn = await sharp(readFileSync(file)).resize(wide, high, { fit: 'cover' }).removeAlpha().linear([1.04, 1.06, 1.1], [0, 0, 0]).ensureAlpha().png().toBuffer()
  const across = await sharp(drawn).composite([{ input: edge('', [[0.24, 0], [0.31, 1], [0.96, 1], [1, 0]]), blend: 'dest-in' }]).png().toBuffer()
  const faded = await sharp(across).composite([{ input: edge('x1="0" y1="0" x2="0" y2="1"', [[0, 0], [0.08, 1], [0.92, 1], [1, 0]]), blend: 'dest-in' }]).png().toBuffer()
  const onWhite = await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 4, background: '#ffffff' } }).composite([{ input: faded, left, top }]).png().toBuffer()
  return sharp({ create: { width: WIDTH, height: HEIGHT, channels: 4, background: ground } }).composite([{ input: onWhite, blend: 'multiply' }]).png().toBuffer()
}

const tick = (c) => el('svg', { width: 18, height: 18, viewBox: '0 0 18 18', style: { marginRight: 8 } }, [el('path', { d: 'M3 9.5 L7.2 13.6 L15 5', stroke: c['--primary'], strokeWidth: 2.6, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' })])

/**
 * @param {{ heading: string, answer?: string, name: string, logo?: string | null, open?: string, button?: string, more?: string, ticks?: string[], road?: number[], fan?: string[][], cover?: string | null, root: string }} page
 * `logo` is a PNG beside `root`; `open` is the word of the plate beside the name, absent when the code is not public
 * @returns {Promise<Buffer>} a PNG
 */
export async function linkPicture({ heading, answer = '', name, logo, open, button, more, ticks = [], road = [], fan = [], cover, root }) {
  const c = themeColors(root)
  const mark = logo ? `data:image/png;base64,${readFileSync(join(root, logo)).toString('base64')}` : null
  const picture = await satori(
    div({ width: WIDTH, height: HEIGHT, alignItems: 'center', justifyContent: 'space-between', padding: '0 62px 0 60px', ...(cover ? {} : { background: c['--background'] }), color: c['--foreground'], fontFamily: 'latin, latin-ext' }, [
      div({ width: cover ? 532 : 566, flexDirection: 'column' }, [
        div({ alignItems: 'center', marginBottom: 26 }, [
          ...(mark ? [el('img', { src: mark, width: 46, height: 46, style: { borderRadius: 11, marginRight: 15 } })] : []),
          div({ fontSize: 29, fontWeight: 600 }, name),
          ...(open ? [div({ marginLeft: 18, padding: '5px 17px 7px', borderRadius: 20, border: `2px solid ${c['--tone-reach']}`, color: c['--tone-reach'], fontSize: 21, fontWeight: 600 }, open)] : []),
        ]),
        block({ textWrap: 'balance', fontSize: size(heading), fontWeight: 600, lineHeight: 1.1, letterSpacing: '-0.015em' }, heading),
        ...(answer ? [block({ marginTop: 22, fontSize: 25, lineHeight: 1.36, color: c['--muted-foreground'], lineClamp: 4 }, answer)] : []),
        ...(button ? [div({ marginTop: 30, alignItems: 'center' }, [
          div({ padding: '14px 26px 17px', borderRadius: 13, background: c['--primary'], color: '#ffffff', fontSize: 24, fontWeight: 600 }, button),
          ...(more ? [div({ marginLeft: 14, padding: '12px 24px 15px', borderRadius: 13, border: `2px solid ${c['--input']}`, background: c['--card'], fontSize: 24, fontWeight: 600 }, more)] : []),
        ])] : []),
        ...(ticks.length ? [div({ marginTop: 24, flexWrap: 'wrap' }, ticks.map((t) => div({ alignItems: 'center', marginRight: 24, marginBottom: 6, fontSize: 20, color: c['--muted-foreground'] }, [tick(c), t])))] : []),
      ]),
      cover ? div({}, []) : road.length ? roadDrawing(c, road) : fan.length ? fanDrawing(c, fan) : div({}, []),
    ]),
    { width: WIDTH, height: HEIGHT, fonts: fonts(root) },
  )
  if (cover) return sharp(await coverOn(c['--background'], cover)).composite([{ input: Buffer.from(picture) }]).png().toBuffer()
  return sharp(Buffer.from(picture)).png().toBuffer()
}
