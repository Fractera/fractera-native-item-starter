---
name: Services, keys and who pays
title: AI Models and API Keys: Which One Works and Who Pays
heading: Which AI model does the work and who pays for it
answer: A service does the work behind a tool. Its description names the model, the price and whose key pays: the app's, yours or nobody's.
order: 70
changed: 2027-01-02
road: 2, 4
next: /under-the-hood/refusals, /under-the-hood/usage-and-cost
---
## A tool says what to do, a service does it

A service is what works behind a tool: an AI model, a paid API or a program on the node. The node is the computer or the server where Fractera is installed.

A tool is what an app can ask your element for, and an element is one program of the node. Each service has its own folder `own/engines/<name>` with a description, `engine.json`, so you replace a model in one place.

The list below shows the services of your element, and a new element calls no model until a tool uses one:

{{engines}}

## `engine.json`

The file `engine.json` is the description of one service. The table lists what the fields of the description tell you:

| Field | What it holds |
|---|---|
| `service`, `model` | Names of the service and the model |
| `price` | Cost of one call, minute or page, in millionths of a dollar |
| `payer` | Choice of whose key pays |
| `env`, `keys` | Name of the key and the page for getting one |
| `limit` | Seconds of waiting before a silent service is given up |
| `changed` | Date of the last check of the model and price |

## Who pays for a request?

The field `payer` has one of three values. You choose the value for each service separately.

### `caller`: the app pays

Each app pays with its own key, which a person of that app types once. The element keeps the key in a separate file, so no other app can see it or use it.

### `owner`: you pay

Your key pays for the apps of the same project as the element. An app that has an owner of its own gets a refusal, so a stranger never works at your cost.

A refusal is an answer that says why there is no result.

### `nobody`: no key pays

The service is a program or a piece of code on the node itself. No app and no owner gives a key for it.

## How does an app learn which services are open to it?

An app sends a request to the address `GET /api/callers/<app>/access`. The answer says for each service whether the app can use it, but the key itself is never shown.

A new element has no tools. The examples on this page are real answers of a native element with two tools, `count-words` in the group `texts` and `find-pages` in the group `web`, which were added as the page [Add a tool](/under-the-hood/add-a-tool) shows. The app in the examples is called `my-app`. The service name Example Search and its price are made up for this guide.

The sample shows which services are open to `my-app`, and the sign … marks what was left out:

```exchange
The app asks which services it can use
GET /api/callers/my-app/access
---
The service is closed until the app has a key
200
{
  "ok": true,
  "who": "my-app",
  "engines": [
    {
      "engine": "web-search",
      "service": "Example Search",
      "page": "https://example.com/keys",
      "open": false,
      "refusal": {
        "code": "no_key",
        "why": "“my-app” pays for Example Search with its own key and has not given one yet",
        …
      },
      "groups": ["web"]
    }
  ]
}
```

If a service needs a key, the field `page` can lead to the page of that service. There a person gets a key or adds money to an empty account.

## How a key gets to the element

If an app pays with its own key and has not given one, the key is added in four steps:

```road
asks | A request is refused | The tool find-pages needs a key, and my-app has not given one.
works | The agent of the app opens a window | The agent, Claude Code in the app, runs the command that the refusal names in “window”.
works | A person enters the key in the window | It has one field and says what the key is for, so the key never goes through a chat.
back | The same request goes through | The request keeps its number, because the first attempt was refused before the work.
```

## What did one request cost?

The answer to a request states its cost, which is the money that the request took. The table explains the values that you can find there:

| In the answer | What it means |
|---|---|
| `"micros": 10000` | The request cost one cent |
| `"micros": null` | The service did not say the cost |
| `"payer": "asker"` | The app paid with its own key |
| `"payer": "owner"` | The owner of the element paid |

Requests with an unknown cost are counted apart from the others.

## In short

- A tool says what to do, and a service does the work.
- The description of a service names its model, its price and who pays.
- An app never pays with the key of another app.
- The answer about open services never shows a key.

## Questions

### Where are the API keys kept in a native element?

The keys are kept in the data folder of the element, in a separate file for each app. They are not in the code and not in the repository.

### How do I change the AI model of a native element?

Tell the agent of the element, which is Claude Code, what model you want. The agent changes the description of the service and tries a call, while your apps go on sending requests in the same way.

### What if a service raises its price?

The agent of the native element writes the new price in the description of the service, with the date of the check. Requests that were paid before keep the cost they had.

### Can one tool use two services?

Yes, the description of a tool lists the services that the tool uses. The program of the tool calls the first of them or another one by its name.
