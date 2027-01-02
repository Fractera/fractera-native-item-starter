# guide: the pages that every native element has

A page is one Markdown file, and its address is its place: `under-the-hood/refusals.md` answers at `/under-the-hood/refusals`. The pages of this element alone lie in `own/guide/`; on the same address the element's own page wins.

- The six sections of the site, in their order: `lib/site/sections.mjs`. Four of them are outlines here, `skeleton: yes`: headings with a hint under each, until the element writes its own page at that address. The words of the starter's own site lie in `starter/` and are shown on that site alone.
- A page of an element names the functions it explains, `tells: tool texts/count-words`. A tool without such a page, or a changed tool under an old page, stops the build: `lib/own/told.mjs`.
- `moved.json` leads the old addresses of pages to the new ones.
- The head of a page and its parts: `lib/site/pages.mjs`.
- The drawings, written as lines of text: `lib/site/drawings.mjs`.
- The marks `{{tools}}`, `{{refusals}}` and others, filled from the code: `lib/site/facts.mjs`.
- `areas.json` holds the words of the numbered areas under the tree of files (`lib/site/files.mjs`).
- `ask.json` holds the words of the chat through Google: the line that goes to Google before a question and the six questions. `%ADDRESS%` in that line becomes the address of the site of this element, `<its name>.fractera.ai` (`lib/site/own-address.mjs`). An element writes its own into `own/guide/ask.json`.
- `lib/site/page-parts.mjs` is the one list of what a page carries, from the menu to the round button.
- `site.json` holds the words around every page: the head, the foot, the buttons, the button that downloads the guide. `address` in the element's own copy names another site instead of `<its name>.fractera.ai`.
- `pictures/` holds photographs of real screens and real results.

`node scripts/check-site.mjs` says which page has fallen behind the code. `node scripts/check-parts.mjs` opens the built pages at the end of every build and says which one has lost a part.
