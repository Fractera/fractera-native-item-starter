// THE DRAWINGS OF THE GUIDE ARE DATA. A drawing is a fence of a page, ```road, ```exchange, ```fan, ```compare, ```tree or ```files: a few lines
// anybody can write and change, drawn by `components/site/drawings.tsx`. The same lines go to a machine as words, so an agent reads what a person sees.
//
//   road       a line is a step: `tone | title | words | parts of an address`; the tone and the address may be left out
//   exchange   what was asked and what came back: a title, a line of the request, a body; the parts stand apart by `---`
//   fan        who meets whom: three columns `a, b, c -> hub -> x, y`; under it a line of words for the reader
//   compare    one thing twice, before and after: a title, under it who meets whom as in a fan; the parts stand apart by `---`, and the last
//              part is the words for the reader. How many connections a picture has is counted, never written
//   tree       names with words beside them: `name | what it is`, two spaces are one level
//   files      folders and files that open by a press: `name/ | number | note`, two spaces are one level. A number leads to the numbered list
//              under the frame, a note stands beside the name, `-` for a place that is empty today. `{{files}}` writes the whole element so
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

/** Two pictures of one thing. `count` is how many connections lead to the last column. */
export function compareOf(text) {
  const parts = text.split(/^---\s*$/m).map((p) => lines(p)), sides = parts.filter((p) => p[1]?.includes('->'))
  return {
    sides: sides.map(([title, row]) => {
      const { columns } = fanOf(row), last = columns.at(-1) ?? [], before = columns.at(-2) ?? []
      return { title: title.trim(), columns, count: before.length * last.length }
    }),
    note: parts.filter((p) => !sides.includes(p)).flat().join(' ').trim(),
  }
}

/** The folders and files of a tree, each with what lies inside: `{ name, folder, number, note, later, inside }`. */
export function filesOf(text) {
  const top = [], open = [{ depth: -1, inside: top }]
  for (const line of lines(text)) {
    const [name, number = '', note = ''] = line.split('|').map((s) => s.trimEnd()), depth = (name.length - name.trimStart().length) / 2
    while (open[open.length - 1].depth >= depth) open.pop()
    const word = name.trim(), said = note.trim()
    const it = { name: word, folder: word.endsWith('/'), number: number.trim(), note: said === '-' ? '' : said, later: said === '-' || said.startsWith('after '), inside: [] }
    open[open.length - 1].inside.push(it)
    open.push({ depth, inside: it.inside })
  }
  return top
}

const inWords = {
  road: (text) => roadOf(text).map((s, i) => `${i + 1}. **${s.title}.** ${s.words}${s.address.length ? ` \`/${s.address.join('/')}\`` : ''}`).join('\n'),
  exchange: (text) => exchangeOf(text).map((p) => `${p.title}:\n\n\`\`\`\n${[p.line, p.body].filter(Boolean).join('\n')}\n\`\`\``).join('\n\n'),
  fan: (text) => {
    const { columns, note } = fanOf(text)
    return `${columns.map((c) => c.join(', ')).join(' → ')}.${note ? ` ${note}` : ''}`
  },
  compare: (text) => {
    const { sides, note } = compareOf(text)
    return `${sides.map((s) => `- **${s.title}:** ${s.columns.map((c) => c.join(', ')).join(' → ')}. ${s.count} connections to services.`).join('\n')}${note ? `\n\n${note}` : ''}`
  },
  files: (text) => ['```', ...lines(text).map((l) => {
    const [name, number = '', note = ''] = l.split('|').map((s) => s.trimEnd()), said = note.trim()
    return `${name}${number.trim() ? `  [${number.trim()}]` : ''}${said && said !== '-' ? `  (${said})` : ''}`
  }), '```'].join('\n'),
  tree: (text) => `\`\`\`\n${text.trimEnd()}\n\`\`\``,
}

/** A text with every drawing said in words: for the machine copy of a page. */
export const drawingsInWords = (body) => body.replace(/^```(road|exchange|fan|compare|tree|files)\n([\s\S]*?)\n```$/gm, (_, kind, text) => inWords[kind](text))
