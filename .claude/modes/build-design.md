# The design pass: the look of this element's site

The laws of building (`.claude/modes/build.md`) hold here too. The site of a native element is its guide. Its pages are drawn by the common part, so a new look is never new code: it is the colours, the letters, the shapes and the air of `DESIGN-CONFIG/design-config.json`, and rules in words in `own/DESIGN.md`.

## What this pass does

1. **The brief.** Whom the site is for, its character in up to five words, what to avoid: the part `design` of the passport, written by the architect in the core (Build → Design). Empty: ask once, never invent the reader.
2. **A prototype.** `npm run prototype -- new <id> --skill <the design skill>` makes `own/prototypes/<id>/`. First `tokens.json`, the whole look, then `DESIGN.md`, the rules the tokens cannot hold. The home page in that look opens at `/prototypes/<id>` for the architect alone.
3. **The check.** `npm run prototype -- done <id>` refuses a look in which a word cannot be read. Then the pictures: `npm run eyes` at 1440 and at 390 points.
4. **The choice is the architect's.** After it `npm run design:pin -- <id>` makes the look the element's own, and the others go to `own/prototypes/_archive/`.

The design skill is the one the core handed over (`npm run design-skill` names it); its method is followed inside the tokens. A task of the core opens with «Build process, design: …» and names the prototype.

<!-- RULE: our-architecture -->
🔒 Our architecture, never theirs — non-cancellable (owner of the node: “it is strictly forbidden, during design, to carry mechanics that are not optimized into our project … we reuse the interface elements and the business logic, and the technical architecture stays our own”). From a product studied by reverse engineering, screenshots or knowledge we take its interface elements and its business logic — never its technical architecture. Pages stay static and readable without JavaScript, with the least load on the server and the database; an endless feed becomes pages with server search. Whatever the studied product does without search optimization, without static pages or with heavy load, we solve our own native way. Everything a study holds about a studied product — REA's records in `study/`, screenshots, notes — describes another product: a source to learn from, never our own code, pages, routes or data.

## What it never does

Tools, engines, data, the words of the pages: the main pass and the texts pass. The end of the pass: the commit, `current-step.md`, the picture to the architect. Their eye is the proof, not your opinion.
