// THE MAP OF THE SITE, ONE LIST. The six sections every native element has, in the order a person asks for them. The architect, 2 January 2027:
// what it is · how it works · how to install it · how to set it up · the cases · under the hood. The menu, the check and the skills read this list.
// The address of a section never changes. An element adds chapters of its own beside them, and takes none of these away.
//   fills   the stages of the skill `grow-with-the-architect` that write the section; null: it comes with the starter
export const SECTIONS = [
  { path: '/', name: 'Description', says: 'what it is, for whom, what a person gets and who pays', fills: '1' },
  { path: '/how-it-works', name: 'How it works', says: 'function by function: where a person finds it, what they see then, how it goes in pictures', fills: '2, 3 and 5' },
  { path: '/install', name: 'Install', says: 'how it comes onto a node', fills: null },
  { path: '/set-up', name: 'Set up', says: 'what a person gives once, and how they see that it holds', fills: '4' },
  { path: '/cases', name: 'Cases', says: 'one person, one wish, from their phrase to the result', fills: '6' },
  { path: '/under-the-hood', name: 'Under the hood', says: 'the architecture, the routes, the skills and the scripts', fills: null },
]
/** The last chapter of the menu: the element's own chapters stand before it. */
export const HOOD = '/under-the-hood'

/** The place of a section in the menu; null for any other page. */
export const sectionAt = (path) => { const i = SECTIONS.findIndex((s) => s.path === path); return i < 0 ? null : { name: SECTIONS[i].name, order: path === HOOD ? 800 : i * 100 } }
