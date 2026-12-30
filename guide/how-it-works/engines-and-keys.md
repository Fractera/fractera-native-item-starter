---
name: Engines, keys and who pays
title: AI Models and API Keys: Which One Works and Who Pays
heading: Which AI model does the work and who pays for it
answer: A tool calls an engine. The sheet of the engine names the service, the model, the price and whose key pays, so a model is replaced in one place.
order: 20
changed: 2026-12-30
road: 2, 4
next: /how-it-works/refusals, /stay-in-control
---
## A tool knows what, an engine knows who

A tool knows what has to be made: a cover of this size with these words. An engine knows who makes it: a service on the internet, a program on the node's machine or a few lines of code. Models are replaced several times a year while a cover stays a cover, so the two lie in different folders.

The engines of this element:

{{engines}}

## What stands on the sheet of an engine

| On the sheet | What it says |
|---|---|
| `service`, `model` | Who does the work. The name of a model stands here and nowhere else |
| `price` | What one call, one minute or one page costs, in millionths of a dollar |
| `payer` | Whose key is used |
| `env`, `keys` | The name of the key and the page where a person gets one |
| `limit` | After how many seconds a silent service is given up |
| `changed` | The day the model and the price were last checked |

## Who pays

### The app that asks

The sheet says `caller`. Each app pays with its own key, which its person types once. The element keeps the key in a cell of that app, where no other app can see it or spend it.

### The owner of the element

The sheet says `owner`. The owner's key pays for the apps of the same project. An app that has an owner of its own is refused, so a stranger never works at your cost.

### Nobody

The sheet says `nobody`. The engine is a program or a piece of code on the node's own machine.

## How an app learns which services are open to it

```exchange
The headquarters asks about its keys
GET /api/callers/hq/access
---
The element answers engine by engine
200
{
  "ok": true,
  "who": "hq",
  "engines": [
    { "engine": "painter", "service": "Sample painter", "page": null, "open": true, "payer": "nobody", "groups": ["pictures"] },
    {
      "engine": "speaker", "service": "Sample speaker", "page": "https://fractera.ai", "open": false, "groups": ["sound"],
      "refusal": {
        "code": "no_key",
        "why": "“hq” pays for Sample speaker with its own key and has not given one yet",
        …
      }
    },
    { "engine": "writer", "service": "Sample writer", "page": null, "open": true, "payer": "nobody", "groups": ["texts"] }
  ]
}
```

The answer says whether a key is there. The key itself is never shown. `page` is the page of the service where a key is got and an empty account is filled.

## How a key gets to the element

```road
asks | A request is refused | The voice-over needs a key, and the headquarters has not given one.
works | The agent of the app opens a window | It runs the command that the refusal names in “window”.
works | The person types the key | The window has one field and says what the key is for. The key never goes through a chat.
back | The same request goes through | Under the same number, since the first attempt was refused before the work.
```

## What one request has cost

| In the answer | What it means |
|---|---|
| `"micros": 40000` | Four cents: a dollar is a million |
| `"micros": null` | The service did not say what the call cost. Such requests are counted apart |
| `"payer": "asker"` | The app has paid with its own key |
| `"payer": "owner"` | The owner of the element has paid |

## In short

- The model, its price and its payer stand on one sheet.
- An app pays with its own key and never with the key of another app.
- A missing key is asked for in a window, once.

## Questions

### Where are the keys kept?

In the data folder of the element, one cell for each app. They are not in the code and not in the repository.

### How do I change the model?

Tell the agent which model you want. It changes the sheet of the engine and tries the call. The apps go on asking in the same way.

### What if a service raises its price?

The agent writes the new price on the sheet together with the day it was checked. Requests that were paid before keep the cost they had.

### Can one tool use two services?

Yes. The sheet of the tool lists its engines, and the script calls the first of them or another one by its name.
