---
for: starter
title: How a Native Element Serves Your Apps, Function by Function
heading: How does a native element work for your apps?
answer: Apps send requests to one address and get a result or a refusal that says why. You ask the agent who used the element and what it cost.
changed: 2027-01-02
next: /install, /set-up, /cases
---
A native element is one program on your node that does one kind of work for all your apps. The node is the computer or the server where Fractera is installed, and an app is the element that sends a request.

People do not open a native element to use it. Apps meet it at its addresses, and you meet it in the chat with its agent, which is Claude Code that lives in the element.

The samples below are real answers of a native element with two tools, `count-words` and `find-pages`. The service name Example Search is made up for this guide.

## Where does an app ask for work?

An app sends its request to the address of a tool. The address names the app, the group of tools and the tool, and the key of the app goes with the request.

### The request and its answer

Here `my-app` asks the tool `count-words` to count the words of a text:

```exchange
The app sends a text
POST /api/callers/my-app/tools/texts/count-words
{
  "number": "letter-7",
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

The app shows the result to its person in its own way. [A request, step by step](/under-the-hood/requests) explains every field.

## Where does an app see why it got no result?

If the work cannot be done, the same address answers with a refusal. It names who has to act and what to do next.

### The refusal and what it asks for

Here the tool `find-pages` needs a key that nobody has given yet:

```exchange
The app asks to find pages
POST /api/callers/my-app/tools/web/find-pages
{
  "number": "search-1",
  "input": { "text": "native element" }
}
---
refused | The refusal says what is missing
412
{
  "ok": false,
  "number": "search-1",
  "refusal": {
    "code": "no_key",
    "whose": "asker",
    "why": "“my-app” pays for Example Search with its own key and has not given one yet",
    …
  }
}
```

The app sends the same request again after the key is given. [Refusals](/under-the-hood/refusals) lists every reason and its next step.

## Where do you see who used it and what it cost?

You ask the agent in its chat, for example: “Who used this element yesterday, and what did it cost?” A program can read the same totals at one address.

### The totals of two days

The sign … marks what was left out of this answer:

```exchange
The node asks for the totals
GET /api/callers?from=2026-12-29T00:00:00+01:00&to=2026-12-31T00:00:00+01:00
---
The element answers with the total and with each app
200
{
  "ok": true,
  "total": { "requests": 5, "answered": 3, "refused": 2, "micros": 0 },
  "callers": [
    { "who": "my-app", "requests": 4, "answered": 2, "refused": 2, … },
    { "who": "second-app", "requests": 1, "answered": 1, "refused": 0, … }
  ],
  …
}
```

The field `micros` counts the cost in millionths of a dollar. [Usage and cost](/under-the-hood/usage-and-cost) explains the rest.

## In short

- An app asks at the address of a tool and gets a result or a refusal.
- A refusal names who has to act and the next step.
- You see who used the element and the cost in the chat with its agent.

## Questions

### Does a person see a native element on the screen?

A person sees the app that sent the request, and the app shows the result. The element has this site and the chat with its agent, and both are for you, the owner of the node.

### Can two apps use one tool at the same time?

Yes, they can. Each tool says how many requests it works on at once, and the other requests wait for their turn.

### What happens if an app sends the same request twice?

If both requests have the same number, the element returns the first answer and does not pay for the work again.
