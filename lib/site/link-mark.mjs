// THE MARK OF A LINK PICTURE: `/snippet.png?v=<mark>`. A messenger and a search keep the picture of an address for weeks and ask for it again only
// when its address is another one. So the address carries what the picture is made of: new words, a new cover, a new colour, and the mark is new by
// itself. The same content gives the same mark, whatever the day, the computer or the build.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Raise it when `link-picture.mjs` itself draws otherwise than before. */
const DRAWING = 2
const bytes = (file) => { try { return readFileSync(file) } catch { return '' } }

/** @param {Record<string, unknown> & { cover?: string | null, logo?: string | null }} made what `linkPicture` is given @param {string} root @returns {string} */
export function linkMark({ cover, logo, root: _, ...words }, root) {
  const sum = createHash('sha256').update(JSON.stringify([DRAWING, words]))
  for (const file of [cover, logo && join(root, logo), join(root, 'config', 'design', 'design-guide-001.css'), join(root, 'DESIGN-CONFIG', 'design-config.json')]) sum.update('\0').update(file ? bytes(file) : '')
  return sum.digest('hex').slice(0, 10)
}
