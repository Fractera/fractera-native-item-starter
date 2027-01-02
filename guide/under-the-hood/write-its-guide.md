---
name: Write its guide
title: How to Write a Guide That People and AI Agents Can Follow
heading: How to write a page about your element
answer: Write one text file in the folder own/guide that answers one question, or ask Claude Code inside the element to write it.
order: 150
changed: 2027-01-02
next: /under-the-hood/architecture, /under-the-hood/requests
---
## One page answers one question

A guide page is a text file that answers one question about your element. An element is one program on your node with its own folder, site and agent. The node is the computer or the server where Fractera is installed.

The pages about requests, keys and refusals come with the starter. Your pages say what your element does and how a person uses it, step by step.

The agent is Claude Code that lives in the element. To get a new page, you can say to it:

> “Write a page: how to count the words of a text.”

The agent writes the page by the skill `voice-of-the-guide`, which holds the rules of the language and the list of words.

## The site has six sections

Every native element has the same six sections, so a reader finds the same thing in the same place:

| Section | What it answers | Who writes it |
|---|---|---|
| Description | What the element is, for whom and what it gives | You and the agent |
| How it works | What each function does and where to find it | You and the agent |
| Install | How the element comes to a node | The starter |
| Set up | What a person gives once, such as a key or a sign-in | You and the agent |
| Cases | One person, one wish and the way to the result | You and the agent |
| Under the hood | The architecture, the addresses, the skills and the commands | The starter |

While you build the element, the check lists the sections that are not written. When the element has a tool and its home page is open to search, a missing section stops the build.

## How to explain a function

The page “How it works” goes from function to function, always in the same order:

```
## Where do you turn on the reading aloud?
Say where the button is and what a person sees after the first press.

### How it works in pictures
![The settings with the switch Read aloud](/pictures/read-aloud.webp)

1. **The switch.** Press it once to turn the reading on.
2. **The voice.** Choose who reads the text.
```

Then the next function begins with its own heading “Where …”. If an element has many functions, each one gets a page of its own inside this section.

If only apps meet a function and there is no screen, show a real request with its answer instead. A page of this section without a screen and without a request does not pass the check.

## A page is one file

The place of a file in the folder `own/guide` gives the page its address:

```tree
own/guide
  count-words.md | answers at /count-words
  prices.md | answers at /prices
  pictures | the pictures of these pages
```

A page begins with a head, as in this example for a tool that counts the words of a text:

```
---
name: Count words
title: How to Count the Words of a Text
heading: How to count the words of a text
answer: Send a text, and the element returns the number of its words.
order: 10
changed: 2027-01-02
---
```

The table shows where a reader sees each field of the head:

| In the head | Where it is seen |
|---|---|
| `name` | In the menu |
| `title` and `answer` | In a search result |
| `heading` | On top of the page |
| `order` | In the place of the page among other pages |
| `changed` | In the date under the heading |

Under the head you write plain text with headings, lists and tables.

A page about work that does not run yet gets one more line in the head, `search: no`. Search engines then leave the page out, and you take the line away when the work runs.

## A function and its page

One more line of the head says which functions the page explains:

```
tells: tool texts/count-words, service openai
```

The page comes before the function. The command that adds a tool refuses until a page names that tool, and a service with a key needs its place in `/set-up`.

When a function changes later, its page changes in the same version. If the page is still true, the version says why it stays as it is.

## A screen stands beside its notes

To explain a screen, put numbered marks on its picture and write a numbered list right after it. Each line of the list begins with a name in bold:

```
![The chat with the button Start](/pictures/start.webp)

1. **Start.** This button opens the first step.
2. **Your answer.** Write it here, in your own words.
```

The site puts the notes to the right of the picture. On a phone the notes go under it.

## See the change on the site

The words and the pictures of your own pages need no build. The command `npm run pages:refresh` checks the pages and then shows the new version.

If you do not run the command, the site shows the change by itself within five minutes. A page with a new address waits for the next build, and until then no link leads to it.

## A drawing is a few lines of text

To add a drawing, you write a few lines like these in the file of the page:

    ```road
    asks | You send a text | The text goes to the element.
    works | The element counts the words | The tool does this work.
    back | The number comes back | You get the result of the count.
    ```

A reader of the page sees these lines as a drawing:

```road
asks | You send a text | The text goes to the element.
works | The element counts the words | The tool does this work.
back | The number comes back | You get the result of the count.
```

The word after the three marks chooses the kind of drawing:

| The word after the three marks | What is drawn |
|---|---|
| `road` | Steps, one after another |
| `exchange` | A request and what came back |
| `compare` | One thing before and after, with the number of connections |
| `fan` | Many on one side, one in the middle, many on the other |
| `tree` | Folders, or a list with explanations |

An agent that reads the page gets the same content in words.

## Lists come from the code

Nobody types the lists of tools, services, refusals and versions in this guide by hand. A page says where a list belongs, and the build of the element makes the list from the folders.

For this reason, such a list stays the same as the code. The file `lib/site/facts.mjs` names every list that a page can show.

## What is checked

The check looks for these problems in every page:

```tree
A section that is missing in a working element | a reader would not find the answer
A tool or a service that no page explains | nobody would know that it is there
A link, a picture, a file or a command that is not there | the page is older than the code
A page without a summary, or with fewer than three questions | the page is not finished
A title longer than 60 letters | a search would cut the title
A phrase that only promises something | the page must say what the element does
```

The command `npm run check:site` names the page and says what is wrong with it.

## Copies for agents

Every page also has a copy in plain text, and you get it if you add `index.md` to its address. The whole guide is one text at `/llms-full.txt`, and the answers to all questions are at `/answers.md`.

For example, you can tell any agent: “Read the guide of this element and help me.”

## In short

- The site has six sections, and four of them are written for your element.
- A page is one text file, and the place of the file gives its address.
- Drawings are lines of text, and lists come from the code.
- Words and pictures of your own pages reach the site without a build.
- A function without its page stops the build, and so does a page that is older than the code.

## Questions

### Which language is the guide of a native element written in?

The guide is written in English. Your own agent retells any page in your language when you ask.

### Can my page replace a page that came with the starter?

Yes, it can. If your page and a page of the starter have the same address, the element shows your page.

### How does a picture get onto a guide page?

The agent of the element puts the file into the folder `pictures` beside your pages and describes in words what the picture shows. A picture without this description does not pass the check.

### Can a search find the same guide pages in many elements?

The pages that come with the starter are open to search only on the site of the starter. The pages that you write for your element are open to search, unless the head of a page says `search: no`.
