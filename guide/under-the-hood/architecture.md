---
name: Architecture
title: AI Microservice Architecture: The Tree of Files
heading: Which folders and files a native element is made of
answer: A native element is a folder of files on your node. Some of these files are yours, and the others come with the starter.
order: 10
changed: 2027-01-02
next: /under-the-hood/requests, /under-the-hood/groups-and-tools
---
## The tree of files

A native element is one program of your node, kept in one folder. The node is the computer or the server where Fractera is installed.

The tree below shows every file of the element, so you can open any folder by pressing its name:

{{files}}

Each number in the tree leads to this list, which says when to open the folder:

{{areas}}

A folder that holds several folders has a file `README.md`, which describes each of them.

## Which files are yours

The folder `own` belongs to your element, and an update never changes it. Your agent puts new tools, services and pages there.

The settings in two other files are yours too: `APP-CONFIG/app-config.json`, `DESIGN-CONFIG/design-config.json`.

An update replaces almost all other files. If you change one of them by hand, the check before the next build stops and shows you the file.

## Adding a tool

You can ask your agent for a new tool, or run this command in the folder of the element. The command makes the folder of the tool with its files and a skill for the agent:

```sh
npm run tool:add -- <group> <tool> "<what it does>"
```

## A request through the files

An app is another element of your node that asks this one to do some work. Every request goes through these files in the same order:

```road
asks | The sender is checked | The key has to belong to the app named in the address. | lib requests door.ts
asks | The fields are verified | The answer to a bad request names every missing or wrong field. | lib requests schema.mjs
asks | The payer is found | The description of the service says who pays: the app or you. | lib requests keys.mjs
works | The request is saved | The request is a file, so a power cut loses nothing. Tools for thousands of small requests skip this step. | lib requests keeper.mjs
works | The tool does the work | The tool calls its service and returns the result. | own tools
back | The answer is sent | A result and a refusal have the same form in every native element. | lib requests envelope.mjs
written | The record is written | The record says who asked, which tool worked, how long it took and what it cost. | lib requests journal.mjs
```

## The data folder

The node gives your element a separate folder for its data. An update, a new build or a return to the previous version does not change this folder.

The tree of the data folder looks like this:

```files
callers/ | 1
  <app>/
    secrets.env
requests/ | 2
  now/ | 3
    <app>/
      <number>.json
  ended/ | 4
    <day>/
      <app>/
        <number>.json
  lines/ | 5
    <day>.jsonl
  sums/ | 6
    <day>.json
  events/ | 7
    <app>.json
    <app>.jsonl
  version.txt
```

The numbers in this tree have their own list:

1. `callers` The keys of the apps, one folder per app. No app pays with another's key.
2. `requests` Everything that the element knows about the requests.
3. `requests/now` The requests in work. A file leaves this folder when its request ends.
4. `requests/ended` The answers and their files, kept until the end of the next day.
5. `requests/lines` One record for each request, kept for ninety days.
6. `requests/sums` The number, time and cost of requests for every quarter of an hour.
7. `requests/events` The news each app wants to hear, and the news it has not read.

The calendar of your element is the one exception. It is kept in the folder `data` beside the code, and its entries do not go to git.

## In short

- Everything special about your element lies in the folder `own`, and an update does not change it.
- The path of a folder inside `app` is the path of its address.
- The requests, the answers and the keys are kept apart from the code.

## Questions

### Can I change a file that came with the starter?

You can, but the next update replaces the file and your change is lost. Ask your agent to put the change into the folder `own` as a tool, a service or a page.

### How does the tree on this page stay correct?

The element reads its own folder every time it is built, so nobody types the tree by hand. If a new folder has no description, the build stops until somebody writes one.

### Does a new tool need a new address?

No. The address for tools works from the first day. A new tool answers at that address after the next build.

### Which program runs the element?

One Next.js server, written in TypeScript and JavaScript. The pages of this site are built once, so every reader gets the same page.
