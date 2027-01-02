---
name: Home
title: One AI Tool Server for All Your Apps | Step-by-Step Guide
heading: One AI tool server for all your apps
answer: A native element is a program on your node that does one kind of work for all your apps, so you connect each service only once.
order: 0
cover: switchboard.webp | Pencil sketch of a small wooden switchboard: three cords end in one orange plug, as all your apps reach their services through one AI tool server
changed: 2027-01-02
next: /install, /under-the-hood/requests, /under-the-hood/build
---
```compare
Every app connects by itself
First app, Second app, Third app -> A model, A paid service, A program
---
With a native element
First app, Second app, Third app -> Native element -> A model, A paid service, A program
---
All apps send their requests in the same way. Only the element knows which service works behind a tool, so a new service means one change instead of three.
```

## Who is it for?

This starter is for developers who want to build a service or a tool that works in Fractera. It can be a search, a converter or a connection to a paid service that many apps need.

An element built from the starter has the form that the Fractera Marketplace accepts. When your element works, you can offer it there as a starter of your own. You set a one-time price and receive half of each sale. Fractera checks every application before it is published.

## What is a native element?

A native element is a program on your node that does one kind of work for all your apps. The node is the computer or the server where Fractera is installed.

If several apps need the same thing, for example web search or file storage, use a native element. You connect the service once, in the element, and every app sends its requests there.

If you choose another service later, you change it only in the element. The apps continue to work without any changes.

## What do you get?

The table shows what your apps need and what the element does for them:

| What your apps need | What the element gives you |
|---|---|
| To do one job for all apps | One address where every app sends requests |
| To keep money apart | A description that says who pays for each service |
| To replace a service | One change in the element and none in the apps |
| To see what happened | A record of who asked, the result and the cost |

## How does a request work?

Every request goes through the same six steps, whatever the app asks for:

```road
asks | An app sends a request | The address names the app, the group of tools and the tool. | callers app tools group tool
asks | The key is checked | If the key is wrong, the answer is a refusal that says why.
asks | The tool is found | Each tool is a folder with its description and its program.
works | The tool does the work | The service, its price and who pays are named in the element, not in the address.
back | The app gets the result | No other app can see it.
written | The record is written | The record says who asked, how it ended and what it cost.
```

## Add your first tool

At the start, the element has no tools. To add the first one, write to its agent in Telegram or in its terminal, in your own words.

The agent is Claude Code that lives in the element. You can say, for example:

> “Add a tool that finds pages on the web.”

> “Use another service for this tool.”

> “Why was the last request refused?”

The agent builds a change beside the working version and checks it before it takes its place. If you do not like the change, you can return to the version before it.

## What does the element never do on its own?

The element always keeps these four rules:

- The element does not pay for a request with a key that nobody gave it.
- The element does not show one app the requests of another.
- The element does not answer agents from outside your node.
- The element does not change the form of an answer without a new version.

## What can the element not do?

You should know these limits before you start:

- The element needs a Fractera node, which gives it an address, the keys and a sign-in.
- People do not see this element, so your app shows them the result.
- The element does not speak MCP, so an app sends a plain HTTP request.
- The element keeps the words of a request and its answer only until the end of the next day.
- A new element calls no model until you add a tool that uses one.

## Where does the element work?

The element works on your node, which is a computer at home or a rented server. A node is a set of small programs that work together: apps for people and elements for the apps.

Each native element has its own folder, address, records and agent.

## In short

- A native element does one kind of work for all your apps.
- Every request ends with a result or with a refusal that says why.
- Each app sees only its own requests.
- At the start, the element has no tools, so you ask for the first one.

## Questions

### Is a new element ready to use?

It works and it answers requests, but it does not have any tools yet. Ask its agent for the first tool in a text message or a voice message.

### Do I have to know how to program?

No. You say what the element should do, and its agent writes the code, checks it and shows you the result.

### Which AI models can it use?

The ones you choose. A model is named in one place, the description of a service, together with its price and with who pays for it.

### Can an app outside my node use it?

No. The addresses for agents of other nodes are closed, and every request to them is refused.
