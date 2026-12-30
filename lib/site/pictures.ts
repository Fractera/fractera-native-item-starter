import "server-only"
import { closeSync, openSync, readSync } from "node:fs"
import { PICTURES, pictures } from "@/lib/site/pages.mjs"

type Shot = { src: string; width: number; height: number }

/** The size of a PNG stands in its first bytes: a page that knows it does not jump while the picture loads. */
function shot(name: string, file: string): Shot {
  const head = Buffer.alloc(24), fd = openSync(file, "r")
  readSync(fd, head, 0, 24, 0)
  closeSync(fd)
  return { src: `/${PICTURES}/${name}`, width: head.readUInt32BE(16), height: head.readUInt32BE(20) }
}

/** A picture by its name, with its narrow twin for a phone when there is one: `road.png` and `road-phone.png`. */
export function pictureOf(name: string): Shot & { phone: Shot | null } {
  const all = pictures(), file = all.get(name), narrow = name.replace(/\.png$/, "-phone.png"), twin = all.get(narrow)
  if (!file) throw new Error(`A page names a picture that is not there: ${name}`)
  return { ...shot(name, file), phone: twin ? shot(narrow, twin) : null }
}
