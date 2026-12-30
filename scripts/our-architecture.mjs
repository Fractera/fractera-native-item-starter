// The one source of the rule "our architecture, never theirs". Every template and root use the same words. The owner made it non-cancellable.
// Each document on the path from a study to code carries it word for word under the line <!-- RULE: our-architecture -->.
// A study happens in the study pass of a custom element. `scripts/check-architecture-rule.mjs` refuses a build if a document lost or changed it.
// 🔒 Change the words here only by the owner's decision, and change every document with them.
export const OUR_ARCHITECTURE =
  '🔒 Our architecture, never theirs — non-cancellable (owner of the node: “it is strictly forbidden, during design, ' +
  'to carry mechanics that are not optimized into our project … we reuse the interface elements and the business logic, and the technical ' +
  'architecture stays our own”). From a product studied by reverse engineering, screenshots or knowledge we take its interface ' +
  'elements and its business logic — never its technical architecture. Pages stay static and readable without JavaScript, with the least ' +
  'load on the server and the database; an endless feed becomes pages with server search. Whatever the studied product does without ' +
  'search optimization, without static pages or with heavy load, we solve our own native way. Everything a study holds about a studied ' +
  'product — REA\'s records in `study/`, screenshots, notes — describes another product: a source to learn from, never our own code, pages, routes or data.'

/** The rule as a guard compares it: one line, single spaces. */
export const flat = (text) => String(text ?? '').replace(/\s+/g, ' ').trim()
