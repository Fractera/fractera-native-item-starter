// THE PARTS OF A PAGE, ONE LIST. What stands on a page of the site and in which order is said here and nowhere else.
// `components/site/guide-page.tsx` draws a page by this list, and `scripts/check-parts.mjs` looks for every line of it in the BUILT pages, at the
// end of every build. A part that is lost, empty or out of its place stops the build. A new part is a line here, its drawing there, its measure in the check.
//
//   on      the kinds of pages that carry the part: `home`, `page` (every ordinary one), `legal`
//   where   `article` inside the text of the page, one under another in the order of this list; `around` in the frame of every page
//   when    only a page that has something for it; without this line the part is on every page of its kinds, whatever the page says
import { headingsOf, isLegal, partsOf } from './pages.mjs'

const ALL = ['home', 'page', 'legal'], GUIDE = ['home', 'page']
/** What only a written page has: an outline (`skeleton: yes`) shows its headings and its hints. */
const written = (page) => !page.skeleton

export const PARTS = [
  { id: 'menu', on: ALL, where: 'around', what: 'the head: a panel for each chapter, and the list of every page' },
  { id: 'crumbs', on: ['page', 'legal'], where: 'article', what: 'the way from the home to this page' },
  { id: 'road', on: ALL, where: 'article', what: 'the steps of the road of a request', when: (page) => written(page) && page.road.length > 0 },
  { id: 'heading', on: ALL, where: 'article', what: 'the question of the page, its only H1' },
  { id: 'kind', on: ['home'], where: 'article', what: 'the line that says what this site is' },
  { id: 'answer', on: ALL, where: 'article', what: 'the short answer', when: (page) => !isLegal(page) || page.answer !== '' },
  { id: 'changed', on: ALL, where: 'article', what: 'the day of the last change', when: written },
  { id: 'buttons', on: GUIDE, where: 'article', what: 'the two buttons: install, the repository' },
  { id: 'cover', on: ['home'], where: 'article', what: 'the cover of the site', when: written },
  { id: 'starter', on: ['home'], where: 'article', what: 'the words «This is a starter»', when: written },
  { id: 'illustration', on: ALL, where: 'article', what: 'a drawing or a picture that explains the subject, with its words', when: (page) => written(page) && (page.path === '/' || page.picture !== null || partsOf(page.body).lead !== '') },
  { id: 'contents', on: ALL, where: 'article', what: 'the steps of the page as links', when: (page) => headingsOf(partsOf(page.body).main).filter((h) => h.level === 2).length > 1 },
  { id: 'body', on: ALL, where: 'article', what: 'the text' },
  { id: 'short', on: GUIDE, where: 'article', what: '«In short»', when: written },
  { id: 'action', on: GUIDE, where: 'article', what: '«Try it in action» with the two buttons' },
  { id: 'questions', on: GUIDE, where: 'article', what: 'the questions and their answers', when: written },
  { id: 'ask', on: ALL, where: 'article', what: 'the chat through Google: a field, six questions, the button' },
  { id: 'take', on: ALL, where: 'article', what: 'the button that downloads the whole guide as one file, for the AI of the reader' },
  { id: 'next', on: GUIDE, where: 'article', what: '«Read next»' },
  { id: 'foot', on: ALL, where: 'around', what: 'the foot with the legal pages and the mark of Fractera' },
  { id: 'corner', on: ALL, where: 'around', what: 'the round button of the chat through Google' },
]

/** The kind of a page. */
export const kindOf = (page) => (page.path === '/' ? 'home' : isLegal(page) ? 'legal' : 'page')

/** The parts this page must carry, in their order. A copy of a page in another language carries the parts of its original: give the original. */
export const partsOn = (page) => PARTS.filter((p) => p.on.includes(kindOf(page)) && (!p.when || p.when(page)))
