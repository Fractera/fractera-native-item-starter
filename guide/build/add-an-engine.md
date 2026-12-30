---
name: Add an engine
title: How to Connect an AI Service or Another Model to Your Tools
heading: How to connect a service or another model
answer: An engine is one folder: the service, its model, its price and whose key pays. A tool calls it by name, so a better service changes no tool.
order: 20
changed: 2026-12-30
next: /how-it-works/engines-and-keys, /how-it-works/refusals, /build/write-its-guide
---
## Say which service you want

> “Find a service that turns photos into pencil drawings, up to three cents each.”

> “Every app pays with its own key.”

The agent reads the documentation of the service first: how it wants to be asked, what a call costs today and what its terms allow. A price from memory never gets onto a sheet.

## One command writes the folder

```
npm run engine:add -- pencil "Pencil" \
  --what "Turns a photo into a pencil drawing" \
  --url https://api.example.com/v1/draw \
  --price 0.03 \
  --keys https://example.com/keys
```

```tree
own/engines/pencil
  engine.json | the sheet: the service, the model, the price, whose key
  call.mjs | how the service is asked
  README.md | what it does and what it costs
```

The sheet looks like this:

```
{
  "name": "pencil",
  "service": "Pencil",
  "what": "Turns a photo into a pencil drawing.",
  "model": null,
  "price": { "micros": 30000, "per": "call" },
  "payer": "caller",
  "env": "PENCIL_API_KEY",
  "keys": "https://example.com/keys",
  "limit": 60,
  "changed": "2026-12-30"
}
```

A dollar is a million micros, so three cents are 30 000. The tool that needs the service names the engine on its own sheet and calls it in one line: `await engine({ photo })`.

## The key is typed into a window

The agent never asks for a key in a chat. Whoever pays gets a window with one field, and the key goes straight into the data of the element. [How a key gets to the element](/how-it-works/engines-and-keys#how-a-key-gets-to-the-element) shows the road.

## Every “no” of a service becomes a word the apps know

Each service refuses in its own way. The common part turns that into the refusals which every app knows already:

| What the service does | What the app hears |
|---|---|
| Does not know the key | `key_refused` |
| Says that the account is empty | `no_money` |
| Stays silent until the limit on the sheet is over | `service_silent` |
| Asks to slow down | `service_refused` and the seconds to wait |
| Refuses for another reason | `service_refused` and the words of the service |

So an app that has learnt these words once is ready for a service it has never met.

## Change the model

> “Draw with the new model and show me five pictures from each.”

The agent changes the line `model` on the sheet, checks the price of that day, tries the tools that use the engine and shows you the difference. Nothing changes for the apps but the pictures.

## An engine that costs nothing

```
npm run engine:add -- resizer "The resizer of the node's machine" \
  --what "Makes a picture smaller" \
  --payer nobody
```

A program on the node's machine or a few lines of code are an engine too, with no key and no price. A tool calls it in the same way, so a paid service can take its place later without a change in the tool.

## In short

- One folder is one service with one model and one price.
- The key of whoever pays is asked for once, in a window.
- The refusals of all services sound the same to the apps.

## Questions

### Can several tools use one engine?

Yes. The engine is written once, and each tool names it on its own sheet.

### Can I keep the old service beside the new one?

Yes. Both are engines. The sheet of the tool lists the ones it may call, and the script chooses between them.

### What if a service counts minutes or pages instead of calls?

The sheet says what the price is for, and the engine says after each call what it has cost. When the service does not tell, the request is counted apart, so the total stays honest.

### Where do I see what a service has cost me?

On your own screen in the node, by app, by group of tools and by tool.
