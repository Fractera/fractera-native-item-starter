---
name: Usage and cost
title: AI Usage and Cost Tracking for Every App You Run
heading: Who used your element and what it cost
answer: Each request leaves one record with the app, the tool, the result and the cost, so you can see who used the element and what it cost.
order: 100
changed: 2027-01-02
road: 6
next: /under-the-hood/versions, /under-the-hood/services-and-keys
---
## What does one record say?

A record is what the element writes down about one request, whether the request was answered or refused. The element is one program of your node with its own folder, site and agent, and the node is the computer or the server where Fractera is installed.

A new element has no tools. The examples on this page are real answers of a native element with two tools, `count-words` in the group `texts` and `find-pages` in the group `web`, which were added as the page [Add a tool](/under-the-hood/add-a-tool) shows. Two apps send requests to it, `my-app` and `second-app`.

The sample shows when a request came, which tool it used, how it ended, how long it took, what it cost and who paid:

```json
{
  "at": "2026-12-30T12:06:35.681Z",
  "number": "letter-8",
  "group": "texts",
  "tool": "count-words",
  "v": "1.0.0",
  "end": "ok",
  "ms": 45,
  "micros": 0,
  "payer": "nobody"
}
```

The record does not contain what was asked or what was answered. So you can follow the cost of your apps without reading their words.

## Ask your agent

If you want to know who used the element, ask its agent in the chat. The agent is Claude Code that lives in the element, and you can write to it, for example:

> “Who used you yesterday, and what did it cost?”

If you prefer a command, run `npm run callers` in the folder of the element.

## Read the totals from a program

If a program needs the numbers, it asks the element for the totals of all apps. The sample shows such an answer, where the sign … marks what was left out:

```exchange
The node asks for the totals of two days
GET /api/callers?from=2026-12-29T00:00:00+01:00&to=2026-12-31T00:00:00+01:00
---
The element answers with the total and with each app
200
{
  "ok": true,
  "total": {
    "requests": 5,
    "answered": 3,
    "refused": 2,
    "micros": 0
  },
  "callers": [
    {
      "who": "my-app",
      "requests": 4,
      "answered": 2,
      "refused": 2,
      "micros": 0,
      "groups": […]
    },
    {
      "who": "second-app",
      "requests": 1,
      "answered": 1,
      "refused": 0,
      "micros": 0,
      "groups": […]
    }
  ],
  "hands": [
    {
      "code": "no_key",
      "who": "my-app",
      "group": "web",
      "engine": "web-search",
      "count": 1,
      "since": "2026-12-30T12:06:35.586Z"
    }
  ]
}
```

The field `micros` counts the cost in millionths of a dollar. The list `hands` holds the problems that only a person can solve, such as a missing key or an empty account.

## Choose whose day you count

A day begins at a different moment in each place. In winter, for example, Vladivostok is nine hours ahead of Madrid, so “today” does not mean the same hours there.

For this reason the element keeps the moment of each request. The one who asks for totals sends two moments, `from` and `to`, by the clock of their own place.

## Who sees what

The table shows what each side can see:

| Who looks | What they see |
|---|---|
| The app that sent the requests | Its own requests one by one, its total and the cost of each order |
| You | The totals of all apps: the number of requests, their results and cost |
| Another app, such as `second-app` | Nothing about the requests of `my-app` |

## What has a whole order cost?

If several requests belong to one piece of work, the app marks each of them with the same `order`. In its own total the app then sees what the whole order has cost.

## How long is it kept?

The element keeps each kind of data for a different time:

| What is kept | How long |
|---|---|
| The words and files of a request | Until the end of the next day |
| The records | Ninety days |
| The totals, by quarters of an hour | Without a time limit |

Because the totals are counted by quarters of an hour, the element can add up a day in any time zone.

## In short

- Each request leaves one record, whether it was answered or refused.
- You see the totals of all apps, and each app sees only its own requests.
- The record does not contain the question or the answer.
- Records are kept for ninety days, and totals are kept without a time limit.

## Questions

### Can I read what my apps ask a native element for?

The totals of a native element show you the requests, their results and their cost, but not their words. The words belong to the app that sent them, so you read them in that app.

### Why does a request to a native element show no cost?

Some services do not say what a call has cost. The totals count such requests separately, so that the sum does not look smaller than it is.

### Does an app see how much it spends in a native element?

Yes, the app reads this at its own address with its own key. It sees its total, the groups of tools it used and the cost of each of its orders.

### What happens with tools that receive thousands of small requests?

The description of such a tool says that it is called often. The tool then leaves one sum for every minute it has worked, so the number of records stays small.
