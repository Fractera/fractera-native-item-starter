// THE DRAWINGS OF THE GUIDE ARE DATA. A drawing is a fence of a page, ```road, ```exchange, ```fan or ```tree: a few lines anybody can
// write and change, drawn by `components/site/drawings.tsx`. The same lines go to a machine as words, so an agent reads what a person sees.
//
//   road       a line is a step: `tone | title | words | parts of an address`; the tone and the address may be left out
//   exchange   what was asked and what came back: a title, a line of the request, a body; the parts stand apart by `---`
//   fan        who meets whom: three columns `a, b, c -> hub -> x, y`; under it a line of words for the reader
//   tree       folders or roads: `name | what it is`, two spaces are one level
export const TONES = ['asks', 'works', 'back', 'written', 'refused']

const lines = (text) => text.split('\n').filter((l) => l.trim())

/** The steps of a road. A line without a tone takes the one of the step before it. */
export function roadOf(text) {
  let tone = 'asks'
  return lines(text).map((line) => {
    const cells = line.split('|').map((s) => s.trim())
    if (TONES.includes(cells[0])) tone = cells.shift()
    const [title = '', words = '', address = ''] = cells
    return { tone, title, words, address: address ? address.split(/\s+/) : [] }
  })
}

/** The parts of an exchange: `{ tone, title, line, body }`. A title may name its tone first: `refused | No key`. */
export function exchangeOf(text) {
  return text.split(/^---\s*$/m).map((part, i) => {
    const [first = '', line = '', ...rest] = part.trim().split('\n')
    const cells = first.split('|').map((s) => s.trim())
    const tone = TONES.includes(cells[0]) ? cells.shift() : i === 0 ? 'asks' : 'back'
    return { tone, title: cells.join(' | '), line: line.trim(), body: rest.join('\n').trim() }
  })
}

export function fanOf(text) {
  const [row = '', ...note] = lines(text)
  return { columns: row.split('->').map((c) => c.split(',').map((s) => s.trim()).filter(Boolean)), note: note.join(' ') }
}

const inWords = {
  road: (text) => roadOf(text).map((s, i) => `${i + 1}. **${s.title}.** ${s.words}${s.address.length ? ` \`/${s.address.join('/')}\`` : ''}`).join('\n'),
  exchange: (text) => exchangeOf(text).map((p) => `${p.title}:\n\n\`\`\`\n${[p.line, p.body].filter(Boolean).join('\n')}\n\`\`\``).join('\n\n'),
  fan: (text) => {
    const { columns, note } = fanOf(text)
    return `${columns.map((c) => c.join(', ')).join(' → ')}.${note ? ` ${note}` : ''}`
  },
  tree: (text) => `\`\`\`\n${text.trimEnd()}\n\`\`\``,
}

/** A text with every drawing said in words: for the machine copy of a page. */
export const drawingsInWords = (body) => body.replace(/^```(road|exchange|fan|tree)\n([\s\S]*?)\n```$/gm, (_, kind, text) => inWords[kind](text))
