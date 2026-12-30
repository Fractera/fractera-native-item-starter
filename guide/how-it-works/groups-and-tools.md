---
name: Groups and tools
title: How to Describe AI Tools So That Every App Can Use Them
heading: How AI tools are arranged and described
answer: A tool is a folder with a script and a sheet. The sheet says what the tool needs and what it gives back, so an app can ask without reading any code.
order: 10
changed: 2026-12-30
road: 3
next: /how-it-works/engines-and-keys, /how-it-works/refusals
---
## The tools of this element

{{tools}}

The starter comes with three samples: a cover, a voice-over and a post. They work by code, call no outside model and cost nothing, so the whole road of a request can be tried on the first day.

## One folder for one tool

```tree
own/tools | every tool of the element
  pictures | a group: the tools an app would look for together
    group.json | one sentence about the group
    cover | a tool
      tool.json | the sheet
      run.mjs | the script that does the work
      examples.json | requests with their answers, for whoever asks for the first time
      README.md | what a person or an agent reads before changing the tool
```

The address of a tool repeats its place. The folder `own/tools/pictures/cover` answers at `/api/callers/<app>/tools/pictures/cover`. The address keeps this length with one group and with ten, and a new tool needs no new road.

## How an app finds the right tool

It asks once what the element can do. One answer lists the groups, the tools with their sheets, the engines, the events and every refusal.

```exchange
An app asks what the element can do
GET /api/contract
---
The element shows every tool with its sheet
200
{
  "ok": true,
  "element": "starter",
  "version": "1.0.0",
  "groups": [{
    "group": "pictures",
    "what": "Pictures for a post, a page or a letter.",
    "tools": [{
      "name": "cover",
      "what": "Draws a cover with a title and a line under it.",
      "version": "1.0.0",
      "engines": ["painter"],
      "input": { … },
      "wait": 20,
      "seats": 2,
      "ask": "POST /api/callers/<you>/tools/pictures/cover"
    }]
  }, … ]
}
```

## What stands on the sheet

| On the sheet | What an app learns |
|---|---|
| `what` | What the tool does, in one sentence |
| `input` | Every field: whether it is required, how long it may be, which values it takes, what is used when it is left out |
| `answer` | What comes back |
| `version`, `changed` | The number of this form of the tool and the day it last changed |
| `engines` | Which services do the work |
| `wait`, `seats` | How many seconds an app stays at the door unless it says otherwise, and how many requests are worked on at once |

## A request is checked before the work

The element holds the request against the sheet and names every mistake at once. Until the request fits, no engine is called and nothing is paid.

```exchange
A cover without a title, in a shape nobody knows
POST /api/callers/hq/tools/pictures/cover
{ "input": { "shape": "round" } }
---
refused | Both mistakes are named
422
{
  "ok": false,
  "number": null,
  "refusal": {
    "code": "bad_request",
    "whose": "asker",
    "why": "input.title is missing: the words on the cover; input.shape: one of wide, square, tall",
    "todo": "Fix what “why” names and send it again."
  }
}
```

## When to open a new group

Put a tool where an app would look for it: a cover and a background are both pictures. When a tool makes another kind of thing, give it a group of its own. A group is one more folder with one sentence about it.

## In short

- A tool is a folder, and its address is its place.
- The sheet tells an app all it needs to ask.
- A request that does not fit the sheet is refused before the work, and the refusal costs nothing.

## Questions

### How do I add a tool?

Tell the agent of the element what the tool should do. It makes the folder, the sheet, the script and the examples. A tool that lacks one of them does not pass the check, and the element is not built with it.

### Does a tool know which app asks?

No. It gets the request and an engine, without the name of the app, so it works for everybody in the same way.

### What happens to the apps when a tool changes?

The tool gets a new number, and the apps that asked to be told hear about it. They read what is new before they ask in the new way.

### Can an AI agent read a sheet?

Yes. The input is described in JSON Schema, the form in which most agents get their tools, and the contract hands over all the sheets in one answer.
