---
name: map-of-the-site
description: >
  Builder skill. The six sections every native element's site has, and the order in which one function is explained. Load it before you choose where a page of the guide stands, when a stage of the work ends, when `npm run check:site` names a missing section, and when somebody asks where a button is and no page says it.
---

# Six sections, and a function told as a ladder

**Process: build**

The architect, 2 January 2027, named the sections every element shows, in this order. `lib/site/sections.mjs` is the one list, and the addresses never change.

| Section | Address | What stands there | Who writes it |
|---|---|---|---|
| Description | `/` | what it is, for whom, what a person gets, who pays | you, stage 1 |
| How it works | `/how-it-works` | function by function, each shown in pictures | you, stages 2, 3 and 5 |
| Install | `/install` | how the element comes onto a node | comes with the starter |
| Set up | `/set-up` | what a person gives once, and how they see that it holds | you, stage 4 |
| Cases | `/cases` | one person, one wish, from their phrase to the result | you, stage 6 |
| Under the hood | `/under-the-hood` | the architecture, the routes, the skills, the scripts | comes with the starter, filled from your files |

- The four sections you write stand from the birth as outlines: headings, and under each a hint that says what belongs there. Copy the outline of `guide/` into `own/guide/`, put words in the place of every hint and take the line `skeleton: yes` out. Until then it is closed to search and counts as not written.
- A section with many questions is a folder: `own/guide/set-up/index.md` and its pages beside it. A page for apps, such as “Use it from your app”, goes under `own/guide/under-the-hood/`.
- A chapter outside the six is made only when none of them can hold it: in the menu it stands after them.
- A page for whoever builds the element never stands in front of a person who uses it: its place is under the hood.

## A function is told as a ladder

`/how-it-works` goes from function to function, and each one is told in the same order:

1. H1: the page.
2. H2: where the button that turns this function on is, and what a person sees after the press.
3. H3, “How it works in pictures”: the screens with their numbered notes, in the order of the person's actions.
4. Then the next function from its own H2. When there are many, each function is a page of its own.

A function that apps alone meet has no screen: in the place of the pictures stands a real request with its answer (`exchange`). The check is red for a page of this section that shows neither. It does not count the functions of a page: that is yours to see.

## When a section is missing

`npm run check:site` lists the sections nobody has written. While the home is closed to a search, or the element has no tool, the list only reminds. When the home is open and a tool is there, a missing section stops the build: a person who came for the answer would not find it.

How a page is written: skill `write-the-guide`. In which order the sections grow: skill `grow-with-the-architect`.
