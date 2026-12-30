---
name: Architecture
title: AI Microservice Architecture: Folders, Roads and Data
heading: How the folders, the roads and the data are arranged
answer: What makes this element different lies in one folder, own. The rest is the same in every native element and is renewed together with the starter.
order: 10
changed: 2026-12-30
next: /how-it-works, /how-it-works/groups-and-tools
---
## The folder that is yours

{{own}}

A folder describes itself: a tool has its sheet, an engine has its sheet, and each has a page to read. The lists of tools and engines are gathered out of the folders by `npm run own`, so nobody keeps them by hand.

## The folders of the element

{{folders}}

Every folder that branches has a `README.md` which says what lies in it and why.

## The roads of whoever asks

An address is read from left to right: who asks, what they want, which one. The app fills in the names in square brackets.

The branch `network` is for agents of other nodes. It is closed, and every request to it is refused.

{{roads}}

## The doors for the node and for the browser

{{node-roads}}

## One request through the files

```road
asks | The door takes the request | The key has to belong to the app that the address names. | lib requests door.ts
asks | The request is held against the sheet | Every missing or wrong field is named at once. | lib requests schema.mjs
asks | The payer is found | The sheet of the engine says whose key is used. | lib requests keys.mjs
works | The work gets a seat | Until it ends, a request is a file on the disk, so a power cut loses nothing. | lib requests keeper.mjs
works | The tool runs | It calls its engine and hands over the result. | own tools pictures cover run.mjs
back | The answer goes back | An answer and a refusal always have the same form. | lib requests envelope.mjs
written | The line is written | Lines are only added, never changed. | lib requests journal.mjs
```

## Where the data lies

The data folder stands outside the code. An update, a new build and a rollback leave it as it is.

```tree
requests | everything about the requests
  now | what is being worked on
  ended | the words and the files of the answers, for a day
  lines | one line for a request, ninety days
  sums | the totals by quarters of an hour, for good
  events | what each app has not read yet
callers | a cell for each app with the keys it has given
```

## In short

- Your part is the folder `own`, and the rest comes from the starter.
- The address of a road is its place in the folders.
- The data lies apart from the code.

## Questions

### May I change a file outside own?

An update replaces these files whole, so your change would be lost. What has to be different belongs in the folder own: a tool, an engine, a page of the guide, a part of the instruction.

### Why does every folder have a README?

A person or an agent that comes for the first time opens one folder at a time. The first line of the page inside says whether this is the right place.

### Does a new tool need a new road?

No. The road with the group and the tool in its address is there from the first day. A new folder among the tools answers after the next build.

### Which program runs all this?

A Next.js server written in TypeScript and JavaScript. The pages of this guide are built once and served as they are.
