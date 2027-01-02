---
for: starter
title: How to Set Up an AI Tool Server: The Agent and the Keys
heading: What do you set up in a native element, and how do you check it?
answer: Sign in to Claude for the agent of the element, and give a key for each paid service once. The element then says which services are open.
changed: 2027-01-02
next: /cases, /under-the-hood/services-and-keys, /under-the-hood/add-a-tool
---
A new element answers requests from the first day. You set up two things: the agent that builds and looks after the element, and the keys of the services that cost money.

The agent is Claude Code that lives in the element. A service is what works behind a tool, for example an AI model or a paid API.

## Sign in to Claude for the agent

Open the element in the panel of Fractera and choose “Claude Code subscription”. The page shows which Claude account the agent works with and lets you sign in.

To check it, write to the agent in the terminal of the element:

> “Say what this element can do.”

If the agent answers, the sign-in holds. An element without tools says that it has no tool yet.

## Give a key for a paid service

If a tool uses a paid service, its key is given once. The description of the service says who pays: each app with its own key, or you with one key for all.

You do not look for the place yourself. The first request without a key is refused, and the refusal opens the way to the window for the key:

```road
asks | A request is refused | The refusal says which key is missing and who has to give it.
works | A window opens | It has one field and says what the key is for.
back | The person enters the key | The key goes to the data of the element and never through a chat.
written | The same request goes through | It keeps its number and is not counted twice.
```

## Check which services are open

An app can ask at any time which services its keys open. In this real answer the key of `my-app` is missing, and the sign … marks what was left out:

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
      "open": false,
      "groups": ["web"],
      …
    }
  ]
}
```

After the key is entered, `open` becomes `true`. The answer never shows the key. The name Example Search is made up for this guide.

## In short

- The agent needs a Claude account, and you sign in on one page of the panel.
- A key for a paid service is entered once, in a window with one field.
- The element says which services are open and never shows a key.

## Questions

### Do I need a key if my tools are made of code alone?

No. A tool that calls no service costs nothing and needs no key, such as the tool that counts the words of a text.

### Can I change a key later?

Yes. Tell the agent which service needs another key, and it opens the same window again.

### Who sees the key I entered?

The element keeps the key in its data, apart from the code. No answer, no record and no page of this site shows it.
