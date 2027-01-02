// A SCREEN AND ITS NOTES. A picture with yellow numbered marks and, right after it, a numbered list with the same numbers, each line with
// its name in bold: on the page they stand side by side, on a phone the notes go under the picture. The text of the page stays plain
// Markdown, so the copy for machines needs nothing of this.
//
//   ![What is seen](/pictures/say-hello.webp)
//
//   1. **Your hello.** Write it in the field below.
//   2. **The answer.** Claude says what it can do on this page.

const isPicture = (node) => node?.type === 'paragraph' && node.children.length === 1 && node.children[0].type === 'image'
/** The name of a note: the bold words its line begins with. */
const named = (item) => item.children[0]?.type === 'paragraph' && item.children[0].children[0]?.type === 'strong'
const isNotes = (node) => node?.type === 'list' && node.ordered === true && (node.start ?? 1) === 1 && node.children.every(named)

/** For react-markdown: a picture and its notes become one `figure`; the list and its lines carry `data-notes` and `data-note`. */
export const screensTogether = () => (tree) => {
  const out = []
  for (let i = 0; i < tree.children.length; i += 1) {
    const node = tree.children[i], next = tree.children[i + 1]
    if (!isPicture(node) || !isNotes(next)) { out.push(node); continue }
    next.data = { hProperties: { dataNotes: String(next.children.length) } }
    next.children.forEach((item, n) => { item.data = { hProperties: { dataNote: String(n + 1) } } })
    out.push({ type: 'screen', data: { hName: 'figure' }, children: [node.children[0], next] })
    i += 1
  }
  tree.children = out
}

/** The screens of a page with a numbered list after them, as they are written: the words of the picture and the lines of the list. */
export const screensIn = (body) =>
  [...body.matchAll(/^!\[[^\]]*\]\(\/pictures\/([^)\s]+)\)\n+((?:\d+\. .+(?:\n|$))+)/gm)].map((m) => ({ file: m[1], notes: m[2].trim().split('\n') }))
