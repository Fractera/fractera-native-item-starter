// Default icons of the app: npm run icons:default. A manifest with no icons means the app cannot be installed (measured: 0 icons on a live site).
// 🔒 The icons show the Fractera mark, on purpose: an abstract figure in the browser tab belongs to nobody. Do not bring back a placeholder.
// They are needed only until the owner uploads an own image: then the set in `iconSet` overrides these files.
// Maskable is a separate file: Android crops the icon to its shell's shape, so the drawing must fit the safe zone, the central 80% of the canvas.

import fs from 'node:fs'
import fs2 from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT = path.join(ROOT, 'public', 'icons')

// Colours of the drawn mark and its background on the iOS splash screens.
const BG = '#0b0f19'
const FG = '#7c6cf0'
const FG2 = '#22d3ee'

// The mark is in `assets/brand/fractera-mark.png`, outside `public/`: it is material for the build, not a file to serve.
const BRAND_MARK = path.join(ROOT, 'assets', 'brand', 'fractera-mark.png')

/**
 * An icon made from the project's mark.
 * 🔒 Maskable gets a wider margin: Android crops the icon to its shell's shape, so the drawing must fit the central 80% of the canvas.
 * One picture for both roles loses its edges as maskable and looks small as an ordinary icon.
 * The background is black like the mark's own (white on opaque black): otherwise a light browser theme shows a white frame around the icon.
 */
async function markFromBrand(size, inset, rounded) {
  const pad = Math.round(size * inset)
  const inner = size - pad * 2
  const r = rounded ? Math.round(size * 0.22) : 0

  const art = await sharp(BRAND_MARK).resize(inner, inner, { fit: 'cover' }).png().toBuffer()

  const canvas = sharp({
    create: { width: size, height: size, channels: 4, background: '#000000' },
  })
    .composite([{ input: art, top: pad, left: pad }])
    .png({ compressionLevel: 9 })

  if (!rounded) return canvas.toBuffer()

  // Corners are rounded with a mask over the finished canvas: the mark is already a raster, so they cannot be drawn in a source SVG.
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" fill="#fff"/></svg>`,
  )
  return sharp(await canvas.toBuffer())
    .composite([{ input: mask, blend: 'dest-in' }])
    .png({ compressionLevel: 9 })
    .toBuffer()
}

/** A drawn mark for the iOS splash screens only, icons use the project's mark. A full screen needs a large figure on a plain field. */
function markSvg(size, inset, rounded) {
  const pad = Math.round(size * inset)
  const inner = size - pad * 2
  const r = rounded ? Math.round(size * 0.22) : 0
  const stroke = Math.max(2, Math.round(inner * 0.11))
  const x = pad
  const y = pad
  const w = inner
  const h = inner

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${r}" fill="${BG}"/>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${stroke}">
    <path d="M ${x + w * 0.2} ${y + h * 0.72} L ${x + w * 0.5} ${y + h * 0.2} L ${x + w * 0.8} ${y + h * 0.72}" stroke="${FG}"/>
    <path d="M ${x + w * 0.34} ${y + h * 0.8} L ${x + w * 0.66} ${y + h * 0.8}" stroke="${FG2}"/>
  </g>
</svg>`)
}

const TARGETS = [
  { file: 'icon-192.png', size: 192, inset: 0.06, rounded: true },
  { file: 'icon-512.png', size: 512, inset: 0.06, rounded: true },
  // Safe zone: the drawing stays inside the central 80%, the background fills the whole canvas.
  { file: 'icon-512-maskable.png', size: 512, inset: 0.14, rounded: false },
  { file: 'apple-touch-icon.png', size: 180, inset: 0.06, rounded: true },
  { file: 'favicon-32.png', size: 32, inset: 0.04, rounded: true },
  { file: 'favicon-48.png', size: 48, inset: 0.04, rounded: true },
]

fs.mkdirSync(OUT, { recursive: true })

const made = []
for (const t of TARGETS) {
  const out = path.join(OUT, t.file)
  await fs2.writeFile(out, await markFromBrand(t.size, t.inset, t.rounded))
  made.push(`${t.file} (bytes: ${fs.statSync(out).size})`)
}

// iOS splash screens. An app installed on an iPhone shows `apple-touch-startup-image` at launch.
// Without it Safari draws a white screen, and on a dark theme the launch looks like a flash and a failure.
// Android takes the background colour from the manifest. iOS needs a raster for each resolution.
// The sizes are those of real devices. Each needs portrait and landscape, so there are twice as many files as rows.
const SPLASH = [
  { w: 1290, h: 2796, name: 'iphone-15-pro-max' },
  { w: 1179, h: 2556, name: 'iphone-15' },
  { w: 1170, h: 2532, name: 'iphone-13' },
  { w: 1125, h: 2436, name: 'iphone-x' },
  { w: 828, h: 1792, name: 'iphone-xr' },
  { w: 750, h: 1334, name: 'iphone-8' },
  { w: 1536, h: 2048, name: 'ipad' },
  { w: 1668, h: 2388, name: 'ipad-pro-11' },
  { w: 2048, h: 2732, name: 'ipad-pro-12' },
]

const SPLASH_OUT = path.join(ROOT, 'public', 'splash')
fs.mkdirSync(SPLASH_OUT, { recursive: true })

/** The mark in the centre, sized by the smaller side: otherwise it stretches in landscape. */
async function splash(w, h, file) {
  const mark = Math.round(Math.min(w, h) * 0.28)
  await sharp({ create: { width: w, height: h, channels: 4, background: BG } })
    .composite([
      {
        input: await sharp(markSvg(mark, 0.08, false)).png().toBuffer(),
        top: Math.round((h - mark) / 2),
        left: Math.round((w - mark) / 2),
      },
    ])
    .png({ compressionLevel: 9 })
    .toFile(path.join(SPLASH_OUT, file))
}

const splashes = []
for (const s of SPLASH) {
  await splash(s.w, s.h, `${s.name}-portrait.png`)
  await splash(s.h, s.w, `${s.name}-landscape.png`)
  splashes.push(`${s.name} (${s.w}×${s.h} and the reverse)`)
}

console.log(`start icons written to public/icons:\n  ${made.join('\n  ')}`)
console.log(`\niOS splash screens written to public/splash (files: ${splashes.length * 2}):\n  ${splashes.join('\n  ')}`)
console.log('\n===ICONS_OK===')
