---
name: write-the-guide
description: >
  Builder skill. Writes and renews the pages of this element's site, its guide. Load it when a tool, an engine or a screen is
  new, changed or gone, when a page is no longer true, or when somebody asks how this element works and no page says it.
---

# The guide: one page answers one question

**Process: build**

The site of a native element is its guide. The pages every native element has lie in `guide/`. Yours lie in `own/guide/`: on the same address your page wins.

## The map of the site

The architect, 2 January 2027, named the sections every element shows, in this order. `lib/site/sections.mjs` is the one list, and the addresses never change.

| Section | Address | What stands there | Who writes it |
|---|---|---|---|
| Description | `/` | what it is, for whom, what a person gets, who pays | you, stage 1 |
| How it works | `/how-it-works` | function by function, each shown in pictures | you, stages 2, 3 and 5 |
| Install | `/install` | how the element comes onto a node | comes with the starter |
| Set up | `/set-up` | what a person gives once, and how they see that it holds | you, stage 4 |
| Cases | `/cases` | one person, one wish, from their phrase to the result | you, stage 6 |
| Under the hood | `/under-the-hood` | the architecture, the routes, the skills, the scripts | comes with the starter, filled from your files |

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

## A page

One Markdown file. Its place is its address: `guide/under-the-hood/refusals.md` answers at `/under-the-hood/refusals`, and in `own/guide/` it is the same. The head of a page and its parts: `guide/README.md`. Look at a page that is there and do the same.

1. The first two sentences answer the question. Whoever reads nothing else knows enough.
2. Then step by step. A step that is seen gets what is seen: a real answer of a tool, or a photograph of a real screen (`npm run eyes`). Nothing is drawn from the head.
3. “In short”: three or four lines.
4. “Questions”: what a person asks after they have read it.

A list the code knows better than you is a mark, never typed by hand: `{{tools}}`, `{{engines}}`, `{{refusals}}`, `{{events}}`, `{{versions}}`, `{{files}}`, `{{areas}}`, `{{routes}}`, `{{pages}}`, `{{own-skills}}`, `{{own-instruction}}`. It is filled at every build.

## A screen and its notes

A screen on a page is an instruction. The reader looks at it, finds the same place on their own phone and knows what to press.

- **Only an agreed screen.** The order of the work is in the skill `grow-with-the-architect`: the home page comes first, and a screen nobody has agreed on is neither drawn nor shown.
- The picture is a photograph of the real screen, or of the agreed one made with the same parts, 390 points wide, in English.
- **Yellow numbered marks** stand on it, three to five, each at the words it speaks of and never over them.
- **The notes** stand to the right of the picture, on a phone under it: the number, the name of the place, one sentence about what it is for or what happens after a press.
- On the page it is plain Markdown: the picture on a line of its own, an empty line, then a numbered list, `1. **The name.** One sentence.` The site puts them side by side and paints the numbers as the marks; any other form stays a picture with a list under it.
- The screens of a page go in the order of a person's actions, step by step. Between two of them one sentence says what the person did.
- The words under the picture, for search and for agents, name everything that is seen on it.

## The tree of files

The page Routes lists every address in the same way: its words are the line `// @api …` of each file, and an address of `own/addresses/` may have such a line too. The page Architecture shows the folders as a tree in a frame: a press opens a folder, down to the last file. It is read from the disk at the build and never typed, and it is never a table. Every group has a number, and a numbered list under the frame says what each area does and what it is for. A new folder of `own/` gets its words from the title of its `README.md`; the words of the common areas stand in `guide/areas.json`.

## What every page carries

One list: `lib/site/page-parts.mjs`. The menu with its panels, the question, the answer, the day, the two buttons, the cover, “This is a starter”, the drawing, the contents, the text, “In short”, “Try it in action”, the questions, the chat through Google, the button that downloads the whole guide, “Read next”, the foot, the round button. The page is drawn by this list, and `npm run check:parts` looks for each part in the built pages: a page without one of them is never published. Never say that a page is finished before this check is green.

- **The cover** is the picture of the whole site: `cover: file | what is seen` in the head of the home, a WebP of 1280 × 720 in `pictures/`. A pencil sketch on cream paper with one object in burnt orange that says what the element does. The object stands on the right and the left third is empty: the same picture goes into the picture of the link. You do not draw it. Write the order for the architect as one text, and they bring the picture.
- **The drawing of the home** explains the subject, it does not decorate. It stands before the first heading, with words under it. `compare` shows one thing before and after.
- **The chat through Google** has words of its own in every element: `own/guide/ask.json`, by the keys of `guide/ask.json`. `prefix` tells Google which element is meant, what it does and where it is described. `items` are the six questions a person asks before they take it. The logo of Google stands nowhere, and nothing is promised about its answer.
- **The button “Download the guide”** gives the reader `/llms-full.txt` as a file for their own AI. Its words stand in `site.json`, `take`.

## The address Google is sent to

The architect, 2 January 2027: “you take the name of the element and make it the subdomain”. Google then reads the site of this element and answers a visitor from it, and the answer costs us nothing.

- The address is `<the name of the element>.fractera.ai`, in small letters with hyphens: “Text to Speech” is `text-to-speech.fractera.ai`, “Mail” is `mail.fractera.ai`. The starter itself is `native-item.fractera.ai`, and the whole project is `fractera.ai`.
- It is made from the name in the passport by `lib/site/own-address.mjs`. In `prefix` write `%ADDRESS%` and never an address by hand. After a new name of the element look at the line again.
- The address in the network is made by the owner of fractera.ai. At the end of the stage of the home page name it to the architect, in one line, as a thing to make: the address, and that it must show this site. Then open it: until it answers, Google has nothing to read there.
- An element with a live site at another address, or with a name that has no Latin letters, names its address in `own/guide/site.json`: `"address": "mail.example.com"`.
- `npm run check:site` is red when the line does not carry the address, and the last step of the build is red when a built page does not.

## What a search engine and a messenger read

The architect, 2 January 2027: a page came to them new, and its card in the chat still had the old picture. Whatever changes on a page changes at the same moment in everything that is read of it from outside.

| You change | Look again at |
|---|---|
| What the page says | `title`, `answer`, `heading`: are they still true? `changed`: today |
| A question or its answer | `changed`; the facts for a search engine take the words from the page |
| The cover | its words in the head of the page; the picture of the link draws itself anew |
| An address | every link to it, `next` of its neighbours |

- The head of the page, the facts, `index.md`, `llms.txt`, `llms-full.txt`, the short answers and the picture of the link are made of the same file. Never write one of them by hand.
- The picture of the link carries a mark in its address, `/snippet.png?v=…`. New content, new mark: whoever reads the page again takes the new picture.
- `npm run check:site` is red when the words are new and the day is old. The last step of the build is red when the head of a page says something else than the page.
- **A messenger keeps the card of an address it has seen.** So look at the picture itself, `<page>/snippet.png`, and not at the card in the chat. When you send the architect a page they have had before, put a new tail on the address, `?v=2`, and the card is made anew.

## Nothing invented

An example is a real answer of this element, taken the same day, or a live element of the node called by its name. No made-up company, no number that nobody counted. What an agreed screen shows before its function works is a sample, and the note says so.

## The words

The words of a page are written in the texts pass, on Sonnet (`npm run pass -- texts`). The skill `voice-of-the-guide` comes first: it has the manner of a page that explains, the manner of a page of reference, the list of words and the reading in translation. No promise, no praise, no word about what does not work yet. Every page goes through `humanizer`.

## What is no longer true

- A screen changed: a new picture with its day, and the old one leaves with its file.
- A tool is gone: its page goes too, and the page that led to it is mended.
- How it was before is told by the page of that version and by no other page.

## The check

`npm run check:site` says which section is missing, which page is broken, which has fallen behind the code and which nobody leads to. Then look at it: `npm run eyes -- <address>` at 390 and at 1280 points. A page that was only read as a file has not been seen.
