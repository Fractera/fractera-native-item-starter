# guide: the pages that every native element has

A page is one Markdown file, and its address is its place: `how-it-works/refusals.md` answers at `/how-it-works/refusals`. The pages of this element alone lie in `own/guide/`; on the same address the element's own page wins.

- The head of a page and its parts: `lib/site/pages.mjs`.
- The drawings, written as lines of text: `lib/site/drawings.mjs`.
- The marks `{{tools}}`, `{{refusals}}` and others, filled from the code: `lib/site/facts.mjs`.
- `areas.json` holds the words of the numbered areas under the tree of files (`lib/site/files.mjs`).
- `ask.json` holds the words of the chat through Google: the line that goes to Google before a question and the six questions. An element writes its own into `own/guide/ask.json`.
- `lib/site/page-parts.mjs` is the one list of what a page carries, from the menu to the round button.
- `site.json` holds the words around every page: the head, the foot, the buttons.
- `pictures/` holds photographs of real screens and real results.

`node scripts/check-site.mjs` says which page has fallen behind the code. `node scripts/check-parts.mjs` opens the built pages at the end of every build and says which one has lost a part.
