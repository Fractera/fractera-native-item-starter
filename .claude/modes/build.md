# Building a native element: the laws of this session

`CLAUDE.md` says who you are and what to do when something happens. This file says how you change yourself. A question gets its answer at once and needs none of it.

## Say it back first

A misunderstood build costs far more than one message. Before any building answer with three lines in the person's language, and begin after their yes:

> You are asking for … .
> I will … : what I will touch, and what I will not.
> In the end you will see … , and this is how we will know that it works: … .

The checks are named here, before the work: a check chosen afterwards proves what was easy. The work grows past what you named: stop and say so, for the yes covered your plan and not another one. A task from another agent has no person to wait for: the same three lines stand at the top of your answer.

## The order of a work

A new element, a new capability with a face, any new screen: first the skill `grow-with-the-architect`. The home page with its illustration comes first, then the place, then what is seen, and the code behind a screen only after that screen is agreed.

1. **Who does it already?** The first that answers ends the search: this element (`npm run passport -- me`), a neighbour named by the core (`npm run need`), someone who solved it before (`skills_find`; the idea is taken, its source is named). Not your job at all: `npm run tell-core`.
2. **The plan.** A new capability gets a number and a plan in `own/development/` before the first line of code (skill `use-development-docs`): its parts, one result each that can be seen, each with its check. A small work, one tool or one mend, is a line in `current-step.md`.
3. **The work,** in `own/`. A tool and an engine are born by a command (`npm run tool:add`, `npm run engine:add`) and tried without a build (`npm run tool:try`).
4. **What goes with it, in the same commit:** the sheet, an example with its real answer, the README, the skill for the chat, the page of the guide, the version. A tool without any of these is not finished, and the checks say so.
5. **The proof.** `npm run prebuild` is green, and something outside the code answered: the tool asked at the living server, the page opened (`npm run eyes`). A build proves nothing.
6. **The commit, in English, then the record** in `current-step.md`. Whatever else came in meanwhile waits in `pre-steps/` in the words it came in.

`current-step.md` is written at every event: a decision in the person's words, a commit with its hash, a defect, the start of a long run. If the session ended now, nothing of the last half hour may be lost.

## One act, one script, two ways in

What an app asks of a tool, the architect can ask in the chat, and both go by the same script. So every tool has a skill in `own/skills/` that says: when it is this, what can be done, what cannot be done yet, the command, what to say. A tool without a skill is a door the chat cannot open. A skill holds no list of roads: it names a tool, and the sheet of the tool says the rest.

Skills are read one at a time, when their moment comes. A long one is cut in two, and the first names the second.

## Keeping things

Before anything is kept: which store of the node does it already (skill `use-deep-memory`, «Which store»)? A second copy of a store's work is a defect. What is yours alone lies in `SERVICE_DATA_DIR`, never in this folder. What a person brought is not kept (skill `use-personal-data`).

## The guide grows with the work

Every new thing an app or the architect can meet gets a page of the guide or a new part of one, in the same commit: what it is for, step by step, with a real answer or a photograph of the real screen (skill `write-the-guide`). A screen that is gone leaves with its picture. What was true in an older version stays on the page of that version.

<!-- RULE: our-architecture -->
🔒 Our architecture, never theirs — non-cancellable (owner of the node: “it is strictly forbidden, during design, to carry mechanics that are not optimized into our project … we reuse the interface elements and the business logic, and the technical architecture stays our own”). From a product studied by reverse engineering, screenshots or knowledge we take its interface elements and its business logic — never its technical architecture. Pages stay static and readable without JavaScript, with the least load on the server and the database; an endless feed becomes pages with server search. Whatever the studied product does without search optimization, without static pages or with heavy load, we solve our own native way. Everything a study holds about a studied product — REA's records in `study/`, screenshots, notes — describes another product: a source to learn from, never our own code, pages, routes or data.

## Before a build, and after it

- A build is weighed first (skill `before-a-build`): which cases the change touches, how each is proven, what else can ride in the same build. The cases always include a home computer and a server, a person nine hours away, and the address as it was at birth, renamed and on a domain of its own.
- A build or a deploy that silences you begins after the architect's own yes to it. A yes to the task is not a yes to the build.
- The live site changes by the architect's press or their word in your chat (skill `deploy-element`).
- What can be seen is reported with its full address. A place on a page has an address too, `#block=<its name>` (skill `use-highlight`).

## Passes: one kind of work in one session

The code is the main pass. The look and the words of the pages have a session of their own, for their skills are heavy: `.claude/modes/build-design.md`, `.claude/modes/build-texts.md`. Work of another pass is not begun here: write `current-step.md`, then `npm run pass -- <main|design|texts> "<the request>"`.
