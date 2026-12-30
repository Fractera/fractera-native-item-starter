---
name: add-an-engine
description: >
  Builder skill. Connects an outside service, a model or a program behind a tool, or replaces one. Load it when a tool needs a
  service, when a model or a price changes, or when a service refuses.
---

# An engine: what stands behind a tool

**Process: build**

An engine is a folder of `own/engines/`. The name of the service, the model, the price and the name of the key stand there and nowhere else, so a new model changes one line.

## Before it is chosen

- Can code do it? Then there is no engine: a model where code is enough is a cost for every request, for good.
- Does the node have it already? `npm run need -- "<what>" --use "<what for>"`. A neighbour is asked by its door and is no engine.
- Name two services to the architect with their prices, read that day on their own pages and never from memory. The choice is theirs.
- Who pays? `caller`: whoever asks, with a key of its own, and this is the rule. `owner`: the owner of this element, for the apps of the project alone. `nobody`: a program or code on this machine.

## The way

1. `npm run engine:add -- <engine> "<the service>" --what "<what it does>" --url https://… --price <dollars> [--per call] [--payer caller|owner] [--env NAME] [--keys https://…] [--model <name>]`.
2. `call.mjs`: how the service wants to be asked, by its own documentation. `askService` turns its troubles into the refusals every native element has: a wrong key, an empty account, a silent service. Do not invent words of your own for them.
3. When the service says what the call cost, give that back: a price of the sheet is only an estimate.
4. The name of the engine goes into `engines` of the tool's sheet.
5. The key to try it with: a window, `npm run ask-person -- "<what for>" --secret <NAME> --where <the page of keys>` (skill `secret-form`).
6. `npm run tool:try -- <group>/<tool> --write`. One paid try is enough. Then once with a wrong key: the refusal must be `key_refused`.

## A model changes

One line in `engine.json`, the price beside it, the day in `changed`. Then `npm run tool:try` for every tool that calls it, and a page of a version: an app sees the model in every answer.

## A service refuses

`npm run callers` says since when and for whom. `no_money` and `key_refused`: the one who pays is told, by the window named in the refusal. `service_silent`: nothing is mended here, the app asks again under a new number. `service_refused`: read its own words in the answer. A refusal by the rules of the service is final (skill `provider-rules`).
