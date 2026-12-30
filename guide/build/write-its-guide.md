---
name: Write its guide
title: How to Write a Guide That People and AI Agents Can Follow
heading: How to write the guide of your element
answer: A page is one text file in the folder own/guide, and its address is its place. The menu, the drawings and the copies for agents are made from it.
order: 30
changed: 2026-12-30
next: /under-the-hood/architecture, /how-it-works
---
## One page answers one question

The guide you are reading stands inside the element. The pages about requests, keys and refusals come with the starter. The pages of your own say what your element does and how a person uses it, step by step.

> “Write a page: how to turn a photo into a drawing.”

## A page is one file

```tree
own/guide
  photo-to-drawing.md | answers at /photo-to-drawing
  prices.md | answers at /prices
  pictures | the pictures of these pages
```

A page begins with a head:

```
---
name: Photo to drawing
title: How to Turn a Photo Into a Pencil Drawing
heading: How to turn a photo into a pencil drawing
answer: Send a photo to the chat and say “make it a drawing”.
order: 10
changed: 2026-12-30
---
```

| In the head | Where it is seen |
|---|---|
| `name` | In the menu |
| `title` and `answer` | In a search result |
| `heading` | On top of the page |
| `order` | Its place among the other pages |
| `changed` | The date under the heading |

Under the head comes plain text with headings, lists and tables.

## A drawing is a few lines of text

These lines stand in the file of a page:

    ```road
    asks | You send a photo | To the chat of your headquarters.
    works | The element draws | The service is named on the sheet of its engine.
    back | The drawing comes back | To the same chat.
    ```

And this is what a reader sees:

```road
asks | You send a photo | To the chat of your headquarters.
works | The element draws | The service is named on the sheet of its engine.
back | The drawing comes back | To the same chat.
```

| The word after the three marks | What is drawn |
|---|---|
| `road` | Steps, one after another |
| `exchange` | A request and what came back |
| `compare` | One thing before and after, with the number of connections |
| `fan` | Many on one side, one in the middle, many on the other |
| `tree` | Folders, or a list with explanations |

An agent that reads the page gets the same steps in words.

## Lists come from the code

The lists of tools, engines, refusals and versions in this guide were not typed by anybody. A page says where a list belongs, and the list is made of the folders when the element is built. So a page cannot fall behind the code. The file `lib/site/facts.mjs` names every list there is.

## What is checked

```tree
A link, a picture, a file or a command that is not there | the page has fallen behind
A page without a summary, or with fewer than three questions | it is not finished
A title longer than 60 letters | a search would cut it
A promise for later | a page tells what works now
```

`npm run check:site` names the page and what is wrong with it.

## Copies for agents

Every page is also a plain text: add `index.md` to its address. The whole guide is one text at `/llms-full.txt`, and the answers to all questions stand at `/answers.md`. So a person can tell any agent: “Read the guide of this element and help me.”

## In short

- A page is one text file, and its place is its address.
- Drawings are lines of text, and lists come from the code.
- A page that has fallen behind stops the build.

## Questions

### Which language is the guide written in?

English. Your own agent retells any page in your language when you ask.

### Can my page replace one that came with the starter?

Yes. When two pages have the same address, yours is shown.

### How does a picture get onto a page?

The agent puts the file into the folder of pictures and says in words what is seen on it. A picture without words does not pass the check.

### Will a search find the same pages in many elements?

No. The pages that come with the starter are open to search on the site of the starter alone. The pages of your own are always open.
