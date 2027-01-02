---
name: Versions
title: How to Change an AI Tool Without Breaking Your Apps
heading: How to change a tool while your apps go on working
answer: Each change of a tool gets a new number, so your apps can read what is new. To go back, ask the agent for the previous version.
order: 110
changed: 2027-01-02
next: /under-the-hood/groups-and-tools, /under-the-hood/usage-and-cost
---
A version is a numbered state of your element, one program with its own folder, site and agent on your node. The node is the computer or the server where Fractera is installed.

When you want a tool to work differently, ask for a new version. Your apps can then see what changed, and you have a way back.

## How do you change a tool?

You tell the agent, which is Claude Code that lives in the element, what should be different. The change then goes through five steps:

```road
asks | You describe the change | You write to the agent in Telegram or in its terminal, in your own words.
works | The agent changes the tool | It changes the program, the description of the tool or both, and raises the number of the tool.
works | The agent proves the change | The examples of the tool run, and the built element gets a real request for the tool.
written | The version gets its page | The page lists what was added, changed and removed, then says why, how it was proven and how to go back.
back | The apps get the news | An app that asked for this event gets a signal and reads what changed since the version it knows.
```

If you change a tool and do not give it a new number, the check fails and the element is not built. For this reason an app can rely on the number.

The same check looks at the services, the skills, the commands and the pages of the element. If one of them is new, different or gone and no version says so, the element is not built.

## What do the two numbers mean?

Each tool has its own number, and the element has one number for all its tools. The number of the element grows with every change that is told to the apps.

The starter under your element has a number too. So this page has two lists, and the newest version stands first in each.

## What changed in this element?

This list belongs to your element alone, and its agent writes it:

{{versions}}

## What changed in the starter?

Every native element stands on the starter. This list comes with its update:

{{starter-versions}}

## What does an app read?

An app asks the address `/api/contract/changes?since=` with the version it already knows at the end. The answer in this example comes from a native element with the version 1.1.0, in which two tools were added:

```exchange
An app that knows version 0.9.0 asks what is new
GET /api/contract/changes?since=0.9.0
---
The element lists every later version
200
{
  "ok": true,
  "since": "0.9.0",
  "version": "1.1.0",
  "changes": [
    {
      "version": "1.1.0",
      "date": "2026-12-30",
      "title": "The first two tools",
      "tools": { "texts/count-words": "1.0.0", "web/find-pages": "1.0.0" },
      "what": "Two tools: one counts the words of a text, the other finds pages on the web.",
      "added": [
        "tool texts/count-words: counts the words of a text.",
        "tool web/find-pages: finds pages on the web."
      ]
    },
    {
      "version": "1.0.0",
      "date": "2026-12-30",
      "title": "An empty native element",
      "tools": {},
      "what": "The whole common part of a native element, with no tool and no service in it."
    }
  ]
}
```

## How do you go back?

If you do not like a change, tell the agent in your own words:

> “Bring back the previous version.”

The page of each version ends with the way back, which is written on the day of the change. The code of every version stays in the repository of the element, so the agent can return to it.

## What does an update of the starter do?

The starter is the base of your element, and it is developed further too. Its update replaces the files of the starter and changes nothing inside the folder `own`.

Your tools, services, pages and versions are kept in that folder, so they stay as they are.

## In short

- Every version says what was added, changed and removed, and how to go back.
- The numbers of the tools are checked before every build.
- An app can read what is new since the version it knows.
- An update of the starter does not change the folder `own`.

## Questions

### Do my apps have to change when a tool changes?

An app has to change only when the form of the request or of the answer is different. The page of the version says so, and the agent of that app makes the change on its side.

### What can I do if I do not like the new version of a tool?

Ask the agent of the element to bring back the previous version. The code of both versions stays in the repository of the element.

### Who decides that a tool of my element changes?

You decide, because you are the owner of the node. The agent can propose an improvement, but it changes nothing until you agree.
