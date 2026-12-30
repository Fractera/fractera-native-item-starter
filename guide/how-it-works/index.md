---
name: How it works
title: How an AI Tool Server Handles a Request, in Six Steps
heading: How an AI tool server handles a request
answer: An app sends a request to one address. The element checks the key, finds the tool, does the work and sends back the result or the reason why not.
order: 500
changed: 2026-12-30
road: 1, 2, 3, 4, 5, 6
next: /how-it-works/groups-and-tools, /how-it-works/engines-and-keys, /how-it-works/refusals, /how-it-works/long-work
---
## Follow one cover from the question to the answer

A person writes to their personal headquarters: “Make a cover for the post about fishing.” The headquarters does not draw. It asks the native element that does.

```road
asks | The headquarters sends a request | The address says who asks, which group and which tool. What to draw stands inside the request. | callers hq tools pictures cover
asks | The key is checked | The node gives every app a key of its own for this element, and it has to be the key of the app named in the address.
asks | The tool is found | Its sheet says what it needs. A request without a title goes back before any work begins.
works | The engine draws | The tool calls its engine. Only the engine knows which service does the work and what it costs.
back | The headquarters gets the picture | The answer names the file, and no other app can open it.
written | One line is written down | Who asked, which tool, how it ended, how long it took and what it cost. The title of the post is not in that line.
```

## What is sent and what comes back

```exchange
The headquarters asks for a cover
POST /api/callers/hq/tools/pictures/cover
{
  "number": "post-31-cover",
  "order": "214",
  "input": {
    "title": "Fishing at dawn",
    "line": "What the bay gave us in December"
  }
}
---
The element answers
200
{
  "ok": true,
  "number": "post-31-cover",
  "state": "done",
  "answer": { "file": "cover.svg", "width": 1200, "height": 630 },
  "files": [{
    "name": "cover.svg",
    "type": "image/svg+xml",
    "bytes": 793,
    "url": "/api/callers/hq/jobs/post-31-cover/cover.svg"
  }],
  "engine": "painter",
  "model": null,
  "cost": { "micros": 0, "payer": "nobody" },
  "ms": 7,
  "version": "1.0.0"
}
```

The sample tool of the starter drew this cover by code, without a model, in seven thousandths of a second:

![A cover: a red sun over grey hills, the title “Fishing at dawn” and under it “What the bay gave us in December”](/pictures/cover.png)

## What an app puts into a request

Only `input` is always needed. The rest is there when an app has a use for it.

| Field | What it is for |
|---|---|
| `input` | What the tool needs: here the title and the line under it |
| `number` | The app's own number of the request. A repeat under the same number is neither done nor paid again |
| `order` | The project or the task the request belongs to. The app sees later what the whole task has cost |
| `at`, `tz` | The moment and the time zone of the person. A tool that counts days refuses to guess them |
| `wait` | How many seconds the app is ready to stay at the door |

## Why a request has a number

The connection drops, and the headquarters never hears the answer. It sends the same request once more under the same number. The element knows this number already and gives the answer it has: the cover was drawn once and paid once.

An app that sends no number gets one from the element, and its repeat is then a new request.

## What else the answer says

| Field | What it says |
|---|---|
| `engine`, `model` | Which service did the work and with which model |
| `cost` | The price in millionths of a dollar and whose key paid it |
| `ms` | How long the work took, in thousandths of a second |
| `version` | Which version of the tool has answered |

## In short

- An app asks at one address and fills in the same form, whatever the tool is.
- The key says who asks. What a request tells about itself is not believed.
- Every request ends with an answer or with a refusal, and either of them leaves one line in the journal.
- A number protects from paying twice.

## Questions

### Does the app have to know which model draws the picture?

No. The app names the tool. The model stands on the sheet of the engine, and the answer says which one has worked.

### What happens when several apps ask at once?

Each tool says how many requests it works on at the same time, and the others wait for their turn. When too many wait already, the app is told after how many seconds to come again.

### Who can read what an app has asked for?

That app alone. The words of a request and the files of its answer are kept for a day after the end and then erased. The journal has none of them.

### What if the power goes off in the middle of the work?

The element takes the unfinished request up again when it starts. A part that was finished and written down is not made a second time.
