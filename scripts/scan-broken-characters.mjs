// NO BROKEN LETTER IN ANY FILE OF THIS ELEMENT: `npm run check:encoding`, and before every build.
// Dictation, a copied text or a bad script may leave a control byte or the sign U+FFFD where a letter stood. The file still parses, the build
// is green, and the page shows an empty box. The check names the file, the line and the code of the sign: put the right letter there by hand,
// never by a blind replacement (one and the same broken byte stands for different letters in different words).
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

const ROOT = join(import.meta.dirname, "..")
const TEXT = /\.(?:ts|tsx|mts|js|jsx|mjs|cjs|md|json|css|html|yml)$/
/** A replacement sign, a control byte but tab and new line, a C1 control, or the halves of a letter read in a wrong encoding. */
const BROKEN = /[\uFFFD\uFFFC\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]|[\u00C2\u00C3][\u0080-\u00BF]/g

// git gives the list, so an ignored build output and the packages are never read.
// ✗ A walk over folders read minified chunks of `.next.last-good` (false U+0085 and U+FFFD),
// and in `node_modules.old-<time>` it read tens of thousands of files: the build hung for over an hour.
const files = execFileSync("git", ["-C", ROOT, "ls-files", "-co", "--exclude-standard"], { encoding: "utf8", maxBuffer: 64e6 })
  .split("\n").filter((f) => TEXT.test(f) && existsSync(join(ROOT, f)))
const found = []
for (const file of files) {
  readFileSync(join(ROOT, file), "utf8").split("\n").forEach((line, i) => {
    for (const m of line.matchAll(BROKEN)) {
      const code = `U+${m[0].charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")}`
      found.push(`${file}:${i + 1}: ${code} in «${line.slice(Math.max(0, m.index - 30), m.index)}[${code}]${line.slice(m.index + m[0].length, m.index + 30)}»`)
    }
  })
}
if (found.length) {
  console.error(`===ENCODING_FAILED=== broken letters: ${found.length}\n${found.slice(0, 40).join("\n")}\nPut the right letter in its place by hand.`)
  process.exit(1)
}
console.log(`===ENCODING_OK=== ${files.length} files, no broken letter`)
