---
name: Architecture
title: AI Microservice Architecture: The Tree of Files
heading: Which folders and files a native element is made of
answer: A native element is one folder on your node. What is special about it lies in the folder own, and the rest is the same in every native element.
order: 10
changed: 2026-12-30
next: /how-it-works, /how-it-works/groups-and-tools
---
## The tree of files

A native element is one program of your node, the computer or the server where Fractera is installed. The tree below shows all of its files. To see what is inside a folder, press its name.

{{files}}

The numbers in the tree lead to this list:

{{areas}}

When a folder contains several other folders, its `README.md` describes each of them.

## Which files are yours

The folder `own` belongs to your element. The agent writes the tools, the services and the pages there, and an update of the starter does not change them. The settings in `APP-CONFIG/app-config.json` and `DESIGN-CONFIG/design-config.json` are yours too.

Almost all other files come from the starter, and an update replaces them. If somebody changes one of these files by hand, the check before the next build stops and names the file.

## How a request goes through the files

An app is another element of your node that asks this one to do some work. When an app sends a request, the request passes these files in the same order every time.

```road
asks | The sender is checked | The key has to belong to the app that is named in the address. | lib requests door.ts
asks | The fields are checked | If a field is missing or wrong, the answer names every such field. | lib requests schema.mjs
asks | The key of the service is found | The description of the service says who pays: the app or the owner of the element. | lib requests keys.mjs
works | The request is saved as a file | If the power goes off, the work continues after the start. A tool for thousands of small requests works without this file. | lib requests keeper.mjs
works | The tool does the work | The tool calls its service and returns the result. | own tools
back | The answer is sent | A result and a refusal have the same form in every native element. | lib requests envelope.mjs
written | The record is written | The record says which app asked, which tool worked, how long it took and what it cost. | lib requests journal.mjs
```

## Where the data is kept

The requests, the answers and the keys of the apps are kept outside the code, in a separate folder that the node gives to the element. An update, a new build and a return to the previous version do not change this folder.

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

1. `callers` The keys that the apps have given. Each app has its own folder, so the key of one app never pays for another.
2. `requests` Everything that the element knows about the requests.
3. `requests/now` The requests that are in work. When a request ends, its file leaves this folder.
4. `requests/ended` The answers and the files that belong to them. They are kept until the end of the next day.
5. `requests/lines` One record for each request. The records are kept for ninety days.
6. `requests/sums` The number of requests, their time and their cost for every quarter of an hour. These numbers are never deleted.
7. `requests/events` What each app wants to hear about, and the news that it has not read yet.

The calendar of the element is the one exception. It is kept in the folder `data` beside the code, and its entries do not go to the repository.

## In short

- Everything special about your element lies in the folder `own`, and an update does not change it.
- The path of a folder inside `app` is the path of its address.
- The requests, the answers and the keys are kept apart from the code.

## Questions

### Can I change a file outside the folder own?

You can, but the next update replaces the file and your change is lost. Ask the agent to put the change into the folder own: as a tool, a service, a page or a part of the instruction.

### How does the tree on this page stay correct?

The element reads its own folder every time it is built, so nobody types the tree by hand. If a new area has no description, the build stops until somebody writes one.

### Does a new tool need a new address?

No. The address for tools works from the first day. When the agent adds a folder to own/tools, the new tool answers at this address after the next build.

### Which program runs the element?

One Next.js server, written in TypeScript and JavaScript. The pages of this site are built once, and then every reader gets the same page.
