---
name: add-a-tool
description: >
  Builder skill. Adds a tool to this element, changes one or takes one out. Load it when an app needs something this element
  does not do yet, when a tool must take or answer something else, or when a tool is no longer needed.
---

# A tool: new, changed, taken out

**Process: build**

A tool is a folder of `own/tools/<group>/`. Its address is made of the names of its folders, so a new tool never needs a new road.

## Before the first line

- The page comes first, or the command refuses. Tell the function on a page of `/how-it-works`, name it in the head, `tells: tool <group>/<tool>`, and close the page with `search: no` until the tool works. Does a person see something of it? Then the page and its screens are agreed with the architect first (skill `grow-with-the-architect`).
- Is it the job of this element? The part “Who I am” of `own/INSTRUCTION.md` decides. If not: `npm run tell-core`.
- What does an app send, and what does it want back? Say both to the architect in one sentence each. Everything else follows from them.
- Which group? A new one only when no group is of that kind.
- Does it need an outside service? Then the engine comes first (skill `add-an-engine`).

## A new tool

1. `npm run tool:add -- <group> <tool> "<what it does>" [--group "<what a new group is for>"] [--engine <engine>]`. The folder it writes works at once.
2. `tool.json`: every field with its type, its limit and a `description` in words, for a refusal is made of them. `needs`: `"tz"` when the work counts days or hours of a person, `"who"` when the tool keeps something of each asker. `wait`: how many seconds an app stays at the door before it gets a number instead of the answer. `"kind": "often"` for thousands of small calls: the journal keeps their sums alone.
3. `run.mjs`: the work. It gets `input`, `engine(ask)`, `at`, `tz`, `file(name, bytes, type)`, `keep(done)`, `event(name, note)`. Who asks it learns only when the sheet says `needs: ["who"]`: then `who` is the id behind the key. Everything kept is kept under it, and an asker named inside `input` is never believed.
4. `npm run tool:try -- <group>/<tool> --write`: the whole road without a build. Its real answer becomes the example.
5. The skill for the chat in `own/skills/`: the command wrote its five parts, fill in what can and cannot be done.
6. `npm run own:version -- <number> "<what is new>"`, then the words of the page it made (skill `write-a-version`).
7. The page of the guide again: the real answer in the place of the sample, `search: no` out when the site is open (skill `write-the-guide`). Then `npm run own`, `npm run prebuild`.
8. After the deploy: `npm run tool:ask -- <group>/<tool> '<a request>'`. The living server is the proof.

## What the common part does not know

`own/README.md` has four more places, each made only when it is needed; `npm run own` puts them to work, and the common part stays untouched.
- A refusal that no native element has: `own/refusals.json`, then `throw new Refusal("<code>")` in the tool. Look into the common list first: most cases are there.
- A test of this tool alone: beside it in `own/`, its line in `own/checks.json`, or the prebuild does not run it.
- Work every minute without waking an agent: `own/clock.mjs`. What it must remember lies on the disk or in the database, never in a variable.
- An address that apps knew before this element had tools: `own/addresses/<name>.mjs`. A new app never gets one: it asks the tool.

## A long work

Longer than a minute: the app gets a number at once. After every finished part `await keep(<what is done>)`: after a power cut `run` begins again and finds it in `kept`. A file has the same name each time, so a part is never made twice.

## A changed tool

Raise `version` in its sheet, change the page that tells this tool and make a page of a version: `npm run own` is red while the page says what it said before. A new field that may be left out is a small step. A field that is gone or now required breaks the apps that ask: write under “The way back” what they must do, and tell the core which apps use it (`npm run callers`).

## A tool that goes

First `npm run callers`: who asked it in the last month. Delete its folder and its skill, make a page of a version. An app that still asks hears that there is no such tool, and what there is instead.
