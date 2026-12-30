---
name: Versions
title: How to Change an AI Tool Without Breaking Your Apps
heading: How a tool changes without breaking the apps
answer: Every change gets a number and a page: what is new, why, how it was proven and how to go back. The apps read it before they use the new form.
order: 10
changed: 2026-12-30
next: /how-it-works/groups-and-tools, /stay-in-control
---
## The road of a change

```road
asks | You say what should be different | In Telegram or in the terminal, in your own words.
works | The agent changes the tool | The script, the sheet or both. The number of the tool goes up.
works | The change is proven | The samples run, and the tool is asked for real on the built element.
written | The page of the version is written | What is new, why, the proof and the way back. From now on the numbers of the tools are frozen.
back | The apps are told | An app that asked for this event gets a knock and reads what has changed since the version it knows.
```

A tool that was changed and kept its old number does not pass the check, and the element is not built. So an app can rely on the number.

## Two numbers

Each tool has a number of its own, and the element has one for all of them. The number of the element grows with every change that is told to the apps.

{{versions}}

## What an app reads

```exchange
An app that knows version 0.9.0 asks what is new
GET /api/contract/changes?since=0.9.0
---
The element answers with every version after it
200
{
  "ok": true,
  "since": "0.9.0",
  "version": "1.0.0",
  "changes": [{
    "version": "1.0.0",
    "date": "2026-12-30",
    "title": "The starter with three sample tools",
    "tools": { "pictures/cover": "1.0.0", "texts/post": "1.0.0", "sound/voice-over": "1.0.0" },
    "what": "Three sample tools of three groups: a cover, a post and a voice-over. They cost nothing."
  }]
}
```

## How to go back

> “Bring back the version of yesterday.”

The page of each version ends with the way back, written on the day of the change. The code of every version stays in the repository of the element, and the agent returns to it when you say so.

## The update of the starter

The starter is developed further too. Its update replaces everything outside the folder `own` and touches nothing inside it, so your tools, engines, pages and versions stay as they are.

## In short

- A change has a number, a reason, a proof and a way back.
- The numbers are checked before every build.
- An app reads what is new since the version it knows.

## Questions

### Do my apps have to change together with a tool?

Only when the form of the request or of the answer has changed. The page of the version says so, and the app's own agent makes the change on its side.

### What if I do not like the new version?

Say it to the agent, and the version before it comes back. Nothing is lost: both stay in the repository.

### Who decides that a tool changes?

You do. The agent can propose an improvement, and it changes nothing until you agree.
