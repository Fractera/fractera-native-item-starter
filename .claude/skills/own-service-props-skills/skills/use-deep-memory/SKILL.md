---
name: use-deep-memory
description: >
  Both natures. Says which store of the node keeps what, and who handles a wish to remember or remind. Load it before you design how anything is kept or found, or when you hear «запомни», «сохрани», «напомни о…».
---

# Which store of the node keeps what

**Process: both**

## «запомни», «напомни»
The core's main agent remembers and reminds, unless `own/INSTRUCTION.md` gives that to you. Judge by the purpose, not by one word: «сохрани файл в проект» is not memory. Pass the words whole, `npm run tell-core -- "<their words>"`, and say so in one line. A decision about your build goes word for word into `own/development/current-step.md`.

## Which store
Choose before you design. One job lives in one store.

| Job | Store |
|---|---|
| Words, photos, PDFs, voice, found by meaning, with date and certainty | deep memory, the element `memory` |
| A tree or catalogue written by code, found by meaning with its neighbours, no model | the graph, in your own space |
| One passage by meaning | vectors |
| Exact list, filter, count, state, date | tables of the data element |
| What was said in a chat | base memory, free, nothing to call |

To learn what your key opens in each store: `npm run ask-core -- "<question>"`.

## Traps
- Deep memory: each save costs one model parse, so keep decisions, never every click. A recall makes at most one model call. It is off by default, wakes for a memory task or while over 1 GB is free, needs `embeddings` up, and cannot forget yet. The core's main agent reads every element's space.
- Graph: one call takes 2.4 to 3.5 s, so never one on every request. A repeated insert replaces an entity's description and adds a text chunk only if it differs. An entity cannot be deleted yet.
- Graph: a `file_path` mark uses `:`, since only the text after the last `/` is kept. In an answer, `origin` names whose space answered.
- Graph: set the similarity threshold per query (0.45 worked, measure yours). Meaning misses bare abbreviations and declined words, so add word search in code.

## Never
- Keep, recall or promise to forget for a person, unless `own/INSTRUCTION.md` gives that to you.
- Make a second copy of what a store already does.
- Keep what a request tells about a person, unless `own/INSTRUCTION.md` names it (skill `use-personal-data`).
