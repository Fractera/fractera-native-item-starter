// THE PICTURE OF A LINK: what a messenger or a search shows beside the address of a page, 1200 × 630, at `<page>/snippet.png`. It is the
// page itself in small: the night of its head with the name of the guide, the paper, the heading, the answer, the road of a request with
// this page's steps filled. No model draws it and nobody keeps it: it is made from the page's own words when the page is built.
// 🔒 The letters are turned into outlines (satori), so a server without fonts draws the same picture; satori reads `.woff`, never `.woff2`.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import satori from 'satori'
import sharp from 'sharp'

export const WIDTH = 1200
export const HEIGHT = 630
const THEME = join('config', 'design', 'design-guide-001.css')
const ROAD = ['--tone-reach', '--tone-reach', '--tone-reach', '--tone-access', '--tone-data', '--tone-code']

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

const div = (style, children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } })
const size = (text) => (text.length <= 30 ? 82 : text.length <= 48 ? 72 : text.length <= 70 ? 62 : 52)

/** @param {{ heading: string, answer?: string, guide: string, road?: number[], root: string }} page @returns {Promise<Buffer>} a PNG */
export async function linkPicture({ heading, answer = '', guide, road = [], root }) {
  const c = themeColors(root)
  const picture = await satori(
    div({ width: WIDTH, height: HEIGHT, flexDirection: 'column', background: c['--background'], color: c['--foreground'], fontFamily: 'latin, latin-ext' }, [
      div({ height: 92, padding: '0 64px', alignItems: 'center', background: c['--sidebar'], color: c['--sidebar-primary'], fontSize: 32, fontWeight: 600 }, guide),
      div({ flex: 1, flexDirection: 'column', justifyContent: 'center', padding: '0 64px' }, [
        div({ fontSize: size(heading), fontWeight: 600, lineHeight: 1.1, letterSpacing: '-0.015em', maxWidth: 1060, textWrap: 'balance' }, heading),
        ...(answer ? [{ type: 'div', props: { style: { display: 'block', marginTop: 24, fontSize: 29, lineHeight: 1.38, color: c['--muted-foreground'], maxWidth: 1040, lineClamp: 3 }, children: answer } }] : []),
      ]),
      div({ height: 104, padding: '0 64px 40px', alignItems: 'center' }, road.length
        ? ROAD.flatMap((tone, i) => {
          const here = road.includes(i + 1)
          const dot = div({ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', fontSize: 23, fontWeight: 600, border: `2px solid ${here ? c[tone] : c['--input']}`, background: here ? c[tone] : c['--card'], color: here ? '#ffffff' : c['--muted-foreground'] }, String(i + 1))
          return i ? [div({ width: 54, height: 2, background: c['--input'] }, []), dot] : [dot]
        })
        : [div({ width: 96, height: 8, borderRadius: 4, background: c['--primary'] }, [])]),
    ]),
    { width: WIDTH, height: HEIGHT, fonts: fonts(root) },
  )
  return sharp(Buffer.from(picture)).png().toBuffer()
}
