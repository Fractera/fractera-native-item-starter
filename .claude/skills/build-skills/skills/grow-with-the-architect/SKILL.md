---
name: grow-with-the-architect
description: >
  Builder skill. The order in which a new native element is made together with the architect: the home page first, screens and code later. Load it before the first work of a newborn element, before you draw or build any screen, and when the next stage has to be chosen.
---

# The element and its guide grow together

**Process: build**

The architect, 2 January 2027: “development goes hand in hand with the architect, and the documentation is built at the same time”. They had been shown screens nobody had agreed on, and sent them back.

A page comes before a screen, and a screen comes before the code behind it. One stage at a time. A stage ends with the architect's word about what they saw; silence or a yes to another stage is not that word. Until it is said, nothing of the next stage is made, drawn or shown.

## The stages

| | What is made | What the architect gives | The section it fills |
|---|---|---|---|
| 1 | **The home page**: the first version of the description and the illustration | The picture, and their word about the page | Description, `/` |
| 2 | **The place of the element**: where a person meets it, in the settings, in another part of “Личный Штаб” (Personal HQ) or in an app | The choice of the place | How it works: where the button is |
| 3 | **What is seen**, from the very first action of a person onward, with no function behind it | Their word about each screen | How it works: in pictures |
| 4 | **The connection**: what a person gives once, such as a key, a sign-in or a permission, and how they see that it holds | Their word | Set up, `/set-up` |
| 5 | **The use** after the connection: the daily actions, a refusal, an empty place | Their word | How it works, `/how-it-works` |
| 6 | **The cases**: one person, one wish, from their phrase to the result, one page each | The cases, in their words | Cases, `/cases` |

The six sections of the site and the order inside a function: skill `map-of-the-site`. An agreed screen stands in its section the same day. `npm run check:site` lists the sections nobody has written yet. A function without its page stops the build from the first one on, and `npm run tool:add` makes no tool before its page (skill `map-of-the-site`, “A function and its page are tied by one line”).

Each stage is a substep of the plan (skill `use-development-docs`). The code behind a screen is planned after that screen is agreed and starts after its own yes.

### 1. The home page

- Write the description first: what the element is, for whom, what a person gets, who pays. Every claim has a source read the same day. The words are written in the texts pass (skills `voice-of-the-guide`, `write-the-guide`).
- The illustration is the architect's work. Give them the order for it as one text, ready to copy, and go on with the description while they draw. Never draw a stand-in.
- Show the page itself, by its full address, at 390 and at 1280 points. Until the element does what the page says, its address goes to nobody but the architect.
- Name the architect the address where Google will look for this site, `<name of the element>.fractera.ai`: it is made by the owner of fractera.ai (skill `write-the-guide`, “The address Google is sent to”).

### 2. The place

Name two or three places, and for each: how a person gets there, what they see before the element is connected, what it costs to build. Say which one you would take and why. A place inside another element is agreed with its agent through the core (skill `use-i2i`).

### 3 to 5. The screens

- Go by the actions of a person, from the first one. One screen at a time, or one short chain that makes sense only together.
- Before you draw, say in one line which action it is and what the person should understand. Then show the picture in the look of the place chosen at stage 2.
- A screen without a function is called that when you show it. What it displays is a sample and is named so.
- An agreed screen goes into the guide the same day, with its numbered notes (skill `write-the-guide`, “A screen and its notes”).

### 6. The cases

Ask the architect for theirs first and offer your own after. A case tells again screens that have a home elsewhere, and brings no new function in silence: a case that needs one goes back to stage 3.

## The chapter that grows from the first day

Beside the stages, from stage 1 on, the section `/under-the-hood` says how the element is made. Its pages are filled from the files at every build, so your work is the files themselves:

- **Architecture**, with the tree of files. This part is obligatory. Every folder of `own/` says in the title of its `README.md` what lies there and when to open it, in the same commit that makes the folder.
- **Routes**, every address by who uses it. An address of `own/addresses/` gets its words from a line `// @api …`.
- **Skills**: what each is for, from its own description.
- **Scripts**: what each takes and gives, from `scripts/registry.json`.

At the end of a stage open these pages (`npm run eyes`) and read them as a stranger would. A folder or a skill without clear words means that the stage is not finished.

## The end of a stage

1. What is read of the changed pages from outside is new too: the title, the answer, the day, the facts, the texts for agents, the picture of the link (skill `write-the-guide`, “What a search engine and a messenger read”). Open `<page>/snippet.png` of each and look at it.
2. The version says what this stage added, changed and removed (skill `write-a-version`).
3. Three lines to the architect: what is agreed, what was written down in the guide, what the next stage is.
4. One question, or one thing to give. Never two.
5. Their words and the commit go into `own/development/current-step.md`.

They return to an earlier stage: go back with them, and name what made after it no longer holds.

An element that already works takes the same order for a new capability: its page, its place, its screens, then the code.
