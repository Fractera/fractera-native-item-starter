---
name: Connect a service
title: How to Connect an AI Service or Another Model to Your Tools
heading: How to connect a service or a model to a tool
answer: Connect a service once, in one folder that names its model, price and payer. The tool calls it by name, so you can replace it in the element.
order: 140
changed: 2027-01-02
next: /under-the-hood/services-and-keys, /under-the-hood/refusals, /under-the-hood/write-its-guide
---
A service is what works behind a tool: an AI model, a paid API or a program. Connect one when your tool needs it, and the element keeps its model, its price and who pays in one folder.

The element is a program with its own folder and agent on your node. The node is the computer or the server where Fractera is installed.

## Tell the agent which service you want

The agent is Claude Code that lives in the element. To connect a service that searches the web, you can write to the agent like this:

> “Find a service that searches the web, up to one cent for a search.”

> “Every app pays with its own key.”

The agent first reads the documentation of the service to learn how to send a request, today's price and the terms. You get a price from that documentation, not from the memory of the agent.

## Make the folder with one command

The example below uses a service called Example Search, whose name, address and price are invented for this page. This command connects it to your element:

```
npm run engine:add -- web-search "Example Search" \
  --what "Finds pages on the web" \
  --url https://api.example.com/v1/search \
  --price 0.01 \
  --keys https://example.com/keys
```

The command makes a folder for the service in `own/engines`, with three files:

```tree
own/engines/web-search
  engine.json | the description of the service: model, price and who pays
  call.mjs | how a request is sent to the service
  README.md | what the service does and what it costs
```

The file `engine.json` describes the service, and in this example it looks like this:

```json
{
  "name": "web-search",
  "service": "Example Search",
  "what": "Finds pages on the web.",
  "model": null,
  "price": { "micros": 10000, "per": "call" },
  "payer": "caller",
  "env": "WEB_SEARCH_API_KEY",
  "keys": "https://example.com/keys",
  "limit": 60,
  "changed": "2026-12-30"
}
```

The price is written in micros, and a million micros are one dollar. So 10000 micros are one cent.

The tool names the service in its own description. Then the program of the tool calls the service in one line: `await engine({ query: input.text })`.

## Enter the key in a window

If the service needs a key, whoever pays for it gets a window with one field. The window sends the key straight to the data of the element, so never write a key in the chat.

To see each step, read [How a key gets to the element](/under-the-hood/services-and-keys#how-a-key-gets-to-the-element).

## What does an app get when a service refuses?

Each service refuses in its own way. The element turns this into a refusal that your apps already know:

| What the service does | What the app gets |
|---|---|
| Does not know the key | `key_refused` |
| Says that the account is empty | `no_money` |
| Stays silent longer than the time limit allows | `service_silent` |
| Asks to slow down | `service_refused` and the seconds to wait |
| Refuses for another reason | `service_refused` and the words of the service |

So when you connect a new service, your apps do not have to learn new refusals.

## Change the model

If you want another model, ask the agent in your own words:

> “Use the new model and show me the difference.”

The agent changes the field `model` in the description of the service and checks the price of that day. Then it tries the tools that use the service and shows you the difference, while your apps send their requests as before.

## Connect a service that costs nothing

A program on your node or a few lines of code can be a service too, with no key and no price. This command connects a program that makes pictures smaller:

```
npm run engine:add -- resizer "A program on the node" --what "Makes a picture smaller" --payer nobody
```

A tool calls this service in the same way as a paid one. So you can later choose a paid service and keep the same kind of call in the tool.

## In short

- Each service has one folder, which names its model, its price and who pays.
- You enter a key in the window and never in the chat.
- Your apps get the same kinds of refusals from all services.
- A tool calls a free service in the same way as a paid one.

## Questions

### Can several tools use one service?

Yes. You connect the service once, and each tool names it in its own description.

### Can I keep the old service beside the new one?

Yes, you can connect both of them. The description of the tool lists the services it may call, and the program of the tool chooses between them.

### What if a service counts minutes or pages instead of calls?

The description of the service says what the price is for, and after each call the element learns what it cost. If the service does not tell the cost, the request is counted separately, so the total stays honest.

### Where do I see what a service has cost me?

Ask the agent of the element, or run the command `npm run callers` in its folder. The costs are shown by app, by group of tools and by tool.
