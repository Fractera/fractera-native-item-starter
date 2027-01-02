# guide: the pages of this element alone

One Markdown file is one page, and its address is its place: `prices.md` answers at `/prices`. A page here wins over the page of the common guide with the same address. Pictures lie in `pictures/`.

How a page is written: `guide/README.md` and the page `/under-the-hood/write-its-guide` of the site.

Four of the six sections are written here: the home `index.md`, `how-it-works.md`, `set-up.md` and `cases.md`. Until then the site shows an outline of each from `guide/`: take its headings, put your words in the place of the hints and leave out the line `skeleton: yes`. `npm run check:site` lists the sections that are not written. A page names the functions it explains in its head, `tells: tool <group>/<name>, service <name>`: without its page a function stops the build.

`site.json` here changes the words around the pages, field by field. One field is not for you: `"starterSite": true` belongs to the element that serves the site of the starter itself. In any other element it opens the common guide to search a second time.
