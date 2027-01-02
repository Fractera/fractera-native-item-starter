---
name: A request, step by step
title: How an AI Tool Server Handles a Request, in Six Steps
heading: What happens between a request and its answer
answer: An app sends a request to one address, and the element checks the key, finds the tool and does the work. The app gets a result or a refusal.
order: 50
changed: 2027-01-02
road: 1, 2, 3, 4, 5, 6
next: /under-the-hood/groups-and-tools, /under-the-hood/services-and-keys, /under-the-hood/refusals, /under-the-hood/long-work
---
## Follow one request from the app to the answer

A request is a message in which an app asks a tool of your element to do some work. The element is a program on your node, which is the computer or the server where Fractera is installed.

A new element has no tools. The examples on this page are real answers of a native element with two tools, `count-words` in the group `texts` and `find-pages` in the group `web`, which were added as the page [Add a tool](/under-the-hood/add-a-tool) shows. The app in the examples is called `my-app`.

```road
asks | The app sends a request | The address names the app, the group and the tool, and the request carries what the tool needs. | callers my-app tools texts count-words
asks | The element checks the key | The node gives every app its own key for this element, and the key must belong to the app in the address.
asks | The element finds the tool | The description of the tool says what it needs, so an incomplete request gets a refusal before any work begins.
works | The tool does the work | If the tool uses a service, such as a model or a paid API, the element knows which one it is.
back | The app gets the answer | The answer holds the result or says why there is none, and no other app can read it.
written | The element writes a record | The record says which app asked, which tool worked, how it ended, how long it took and what it cost.
```

## What is sent and what comes back

The sample shows the request that `my-app` sends to `count-words` and the answer of the element:

```exchange
The app sends a text
POST /api/callers/my-app/tools/texts/count-words
{
  "number": "letter-7",
  "order": "letters",
  "input": { "text": "A native element does one kind of work for all your apps." }
}
---
The element returns the number of words
200
{
  "ok": true,
  "number": "letter-7",
  "state": "done",
  "answer": { "words": 12 },
  "cost": { "micros": 0, "payer": "nobody" },
  "ms": 9,
  "version": "1.0.0"
}
```

## What an app can put into a request

The table lists the fields of a request, and only `input` is always needed.

| Field | What it holds |
|---|---|
| `input` | The data that the tool needs for its work |
| `number` | The app's own number of this request |
| `order` | Any word by which the app groups requests, for counting their cost |
| `at` | The date and time by the clock of the person who uses the app |
| `tz` | The time zone of that person |
| `wait` | The number of seconds that the app waits for the answer |

If several requests have the same `order`, the element later shows the cost of them together.

## Why a request has a number

If the connection breaks, `my-app` does not receive the answer and does not know whether the work is done. It can then send the same request again with the same number.

The element returns the first answer, so it does not do the work or pay for it a second time. If a request has no number, the element gives it one, and a repeat counts as a new request.

## What else the answer says

Besides the result, the answer tells you how the work was done.

| Field | What it says |
|---|---|
| `engine` | The service that did the work, only when a service worked |
| `model` | The model of that service, only when a service worked |
| `cost` | The price in `micros`, millionths of a dollar, and the `payer` |
| `ms` | The duration of the work in thousandths of a second |
| `version` | The version of the tool that answered |

## In short

- An app sends a request to an address that names the app, the group and the tool.
- Every request ends with a result or with a refusal, and the element writes a record of it.
- If an app repeats a request with the same number, the element does not pay for it again.

## Questions

### Does an app have to know which model does the work?

No, the app only names the tool it needs. The service behind the tool is set up in the element, and the answer says which model worked if there was one.

### What happens when several apps ask one tool at once?

Each tool of a native element says how many requests it works on at the same time, and the other requests wait for their turn. If too many requests already wait, the element tells the app after how many seconds to send the request again.

### Who can read what an app has asked a native element for?

Only the app that sent the request can read it and its answer. The element keeps the words of both until the end of the next day and then erases them, and its records never contain these words.

### What if the power goes off while a native element works on a request?

When the element starts again, it continues the unfinished request. A part of the work that was finished and saved is not done a second time.
