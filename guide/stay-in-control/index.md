---
name: Stay in control
title: AI Usage and Cost Tracking for Every App You Run
heading: Which app asked for what and what it cost
answer: Every request leaves one line: the app, the tool, the outcome, the time and the money. The totals for any period are counted out of these lines.
order: 510
changed: 2026-12-30
road: 6
next: /stay-in-control/versions, /how-it-works/engines-and-keys
---
## A day of three apps

Here is one day of a node where three apps ask the same element. Together they sent 1,392 requests and paid $3.40.

```tree
Personal headquarters | 1,284 requests, 9 of them refused, $3.10
  pictures | 912 requests, $2.61
  texts | 331 requests, $0.34
  sound | 41 requests, 9 of them refused, $0.15
Studio site | 96 requests, all for covers, $0.28
Blog | 12 requests, all for voice-overs, $0.02
```

All nine refusals have one reason, and the totals name it: the account from which the headquarters pays for voice-overs is empty.

## What one line holds

```json
{
  "at": "2026-12-30T03:38:54.907Z",
  "number": "film-7-voice",
  "order": "209",
  "group": "sound",
  "tool": "voice-over",
  "v": "1.0.0",
  "engine": "speaker",
  "end": "ok",
  "ms": 961,
  "micros": 0,
  "payer": "asker"
}
```

The line says when, which tool, how it ended, how long it took, what it cost and who paid. What was asked and what was answered is not in it.

## Ask for the numbers

The node asks for the totals of everybody. The period is two moments, from and to.

```exchange
The node asks about 29 December by the clock of Madrid
GET /api/callers?from=2026-12-29T00:00:00+01:00&to=2026-12-30T00:00:00+01:00
---
The element answers with the total, app by app
200
{
  "ok": true,
  "total": { "requests": 1392, "answered": 1383, "refused": 9, "micros": 3400000 },
  "callers": [
    { "who": "hq", "requests": 1284, "refused": 9, "micros": 3100000, "groups": [ … ] },
    { "who": "studio", "requests": 96, "refused": 0, "micros": 280000, "groups": [ … ] },
    { "who": "blog", "requests": 12, "refused": 0, "micros": 20000, "groups": [ … ] }
  ],
  "hands": [{
    "code": "no_money", "who": "hq", "group": "sound", "count": 9,
    "since": "2026-12-29T19:00:00.000Z"
  }]
}
```

Under `hands` stand the troubles that only a person can put right, such as a missing key or an empty account.

## Whose day it is

A day begins in Vladivostok nine hours earlier than in Madrid. The element keeps moments and leaves the word “today” to the one who asks: the screen counts the two moments by your clock, wherever the computer of the node stands.

## Who sees what

| Who looks | What they see |
|---|---|
| An app | Its own requests one by one, its own total, the cost of each of its tasks |
| The architect of the node | The totals of everybody: how many requests, how they ended, what they cost |
| Another app | Nothing |

## What a whole task has cost

An app marks its requests with the task they belong to. In its own total the marks are added up: the task 214 took 114 pictures and 32 cents.

## How long it is kept

```tree
The words and the files | One day after the end of the request.
The lines | Ninety days.
The totals | For good, by quarters of an hour, so that a day of any time zone can be counted out of them.
```

## In short

- One request is one line, whether it was answered or refused.
- The totals show who asked, for what and how much it cost, for any period.
- The words of a request are seen by the app that sent it and by nobody else.

## Questions

### Can I read what my apps ask for?

In the totals you see the tool, the outcome and the cost. The words belong to the app, and you read them there.

### Why does a request show no cost?

Some services do not say what a call has cost. The totals count such requests apart, so that the sum does not look smaller than it is.

### Does an app see how much it spends here?

Yes, at its own address, with its own key. It sees the total, the groups and each of its tasks.

### What about tools with thousands of small calls?

The sheet of such a tool says that it is called often. It leaves one sum for every minute it has worked, so the journal stays small.
