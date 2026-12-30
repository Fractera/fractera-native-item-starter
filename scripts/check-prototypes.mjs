// THE DESIGN PROTOTYPES ARE WHOLE: every folder of own/prototypes has its record and its tokens, and nothing in it is out of its bounds.
// Whether the words can be read in it is asked at `npm run prototype -- done <id>`: a draft may be anything.
import { join } from 'node:path'
import { folder, prototypes, readJson, recordProblems, tokenProblems } from './prototype-lib.mjs'

const wrong = prototypes().flatMap((id) => [...recordProblems(readJson(join(folder(), id, 'prototype.json')), id), ...tokenProblems(readJson(join(folder(), id, 'tokens.json')))].map((w) => `own/prototypes/${id}: ${w}`))
for (const w of wrong) console.error(`  ✗ ${w}`)
console.log(wrong.length ? `===PROTOTYPES_FAILED=== ${wrong.length}` : `===PROTOTYPES_OK=== ${prototypes().length}`)
process.exit(wrong.length ? 1 : 0)
