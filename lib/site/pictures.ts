import "server-only"
import { closeSync, openSync, readSync } from "node:fs"
import { PICTURES, sitePictures } from "@/lib/site/pages.mjs"

type Shot = { src: string; width: number; height: number }

/** The size of a picture stands in its first bytes, in a PNG and in a WebP of any kind: a page that knows it does not jump while the picture loads. */
function sizeOf(head: Buffer): { width: number; height: number } | null {
  if (head.toString("latin1", 1, 4) === "PNG") return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) }
  const kind = head.toString("latin1", 8, 16)
  if (kind === "WEBPVP8 ") return { width: head.readUInt16LE(26) & 0x3fff, height: head.readUInt16LE(28) & 0x3fff }
  if (kind === "WEBPVP8X") return { width: head.readUIntLE(24, 3) + 1, height: head.readUIntLE(27, 3) + 1 }
  if (kind === "WEBPVP8L") { const bits = head.readUInt32LE(21); return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 } }
  return null
}

function shot(name: string, file: string): Shot {
  const head = Buffer.alloc(32), fd = openSync(file, "r")
  readSync(fd, head, 0, 32, 0)
  closeSync(fd)
  const size = sizeOf(head)
  if (!size) throw new Error(`A picture of a page is a PNG or a WebP: ${name}`)
  return { src: `/${PICTURES}/${name}`, ...size }
}

/** A picture by its name, with its narrow twin for a phone when there is one: `road.png` and `road-phone.png`. */
export function pictureOf(name: string): Shot & { phone: Shot | null } {
  const all = sitePictures(), file = all.get(name), narrow = name.replace(/\.(\w+)$/, "-phone.$1"), twin = all.get(narrow)
  if (!file) throw new Error(`A page names a picture that is not there: ${name}`)
  return { ...shot(name, file), phone: twin ? shot(narrow, twin) : null }
}
