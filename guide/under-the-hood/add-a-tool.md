---
name: Add a tool
title: How to Add a Tool to an AI Tool Server, Step by Step
heading: How do you add your first tool?
answer: To add a tool, you tell the agent what it should do. One command makes its folder, and then the agent describes the tool, writes the work and tries it.
order: 130
changed: 2027-01-02
next: /under-the-hood/connect-a-service, /under-the-hood/groups-and-tools, /under-the-hood/versions
---
A tool is what an app can ask your element to do, and an app is the element that sends the request. An element is one program on your node, with its own folder, site and agent, and the node is the computer or the server where Fractera is installed.

Add a tool when your apps need a new kind of work. The steps below build `count-words`, which counts the words of a text by code alone, so it needs no service and costs nothing.

## Tell the agent what the tool should do

The agent is Claude Code that lives in the element. You can tell it in your own words:

> “Add a tool that counts the words of a text.”

The agent needs to know what an app sends and what it gets back. Here the app sends a text and gets back the number of its words.

## Write its page first

The agent first explains the tool on the page “How it works” of your element. In the head of the page it names the tool:

```
tells: tool texts/count-words
search: no
```

The second line keeps the page away from search engines until the tool works. You read the page before the work begins, and the next command refuses while no page names the tool.

## Make the folder of the tool

One command makes the folder, where `texts` is the group and `count-words` is the name of the tool:

```
npm run tool:add -- texts count-words "Counts the words of a text" --group "Work with texts"
```

The tree shows the files that belong to the new tool:

```tree
own/tools/texts/count-words
  tool.json | the description of the tool
  run.mjs | the work of the tool
  examples.json | a request and its answer
  README.md | when to use the tool
own/skills/count-words
  SKILL.md | how to ask for the tool in the chat
```

Right after the command, the tool already answers, but it only returns the text that was sent. The next two steps give it a description and real work.

## Describe what the tool takes

The file `tool.json` is the description of the tool, and it says which fields an app sends and receives:

```json
{
  "input": {
    "type": "object",
    "required": ["text"],
    "properties": {
      "text": {
        "type": "string",
        "minLength": 1,
        "maxLength": 2000,
        "description": "the text to count"
      }
    }
  },
  "answer": "The number of words."
}
```

The element checks every request against this description, so a wrong request does not reach the program. The app gets a refusal that says why, as this sample shows:

```exchange
The text is missing, and one field is unknown
POST /api/callers/my-app/tools/texts/count-words
{
  "input": { "language": "en" }
}
---
refused | The refusal names both mistakes
422
{
  "ok": false,
  "number": null,
  "refusal": {
    "code": "bad_request",
    "whose": "asker",
    "why": "input.text is missing: the text to count; input.language is not known here: there are text",
    "todo": "Fix what “why” names and send it again."
  }
}
```

## Write the work

The file `run.mjs` is the program of the tool, and here it counts the words:

```js
export async function run({ input }) {
  return { words: input.text.trim().split(/\s+/).length }
}
```

If another tool needs more than the fields of the request, its program can use these names:

| In the program | What it does |
|---|---|
| `engine(ask)` | Calls the service named in the description |
| `at`, `tz` | Give the moment and time zone of the person |
| `file(name, bytes, type)` | Adds a file to the answer |
| `keep(done)` | Saves a finished part, so a power cut does not lose it |
| `event(name, note)` | Tells the app about a step of long work |

The program does not know which app asks, so it treats all apps alike. [Long work](/under-the-hood/long-work) explains what the app gets while long work is going on.

## Try the tool before a build

To try the tool without a build, send its first example with this command:

```
npm run tool:try -- texts/count-words --write
```

The request passes the same checks and work as a request from an app, and the result looks like this:

```json
{
  "ok": true,
  "number": "count-words-1",
  "state": "done",
  "answer": { "words": 2 },
  "cost": { "micros": 0, "payer": "nobody" },
  "ms": 4,
  "version": "1.0.0"
}
```

The option `--write` saves the answer as the example. So the example shows an answer that the tool has really given.

## Ask for the tool in the chat

The first command also made a skill, so you can ask the agent in the chat:

> “How many words are in this text?”

The agent uses the same address as an app, so the request is checked and recorded in the same way. [Skills](/under-the-hood/skills) explains what the agent reads in a skill.

## Tell the apps about the tool

To tell the apps what is new, make a new version of your element with this command:

```
npm run own:version -- 1.1.0 "A tool that counts words"
```

The agent fills in the page of the version: what is new, why, how it was tested and how to go back. The element is not built without this page, and after the next build the tool answers the apps.

[Versions](/under-the-hood/versions) shows what the apps can read about each change.

## In short

- The page of a tool is written first, and the command refuses without it.
- One command makes the folder of a tool, and the tool answers at once.
- The element checks every request before the program receives it.
- You can try a tool before a build.
- The apps learn about a new tool from the page of a version.

## Questions

### What if the work of a tool takes minutes?

The app gets a number at once and then asks for the answer later, or the element tells it when the work ends. The program of the tool can save every finished part, so after a power cut the work continues from the next part.

### Does a new tool need a new address?

You do not have to set up an address by hand. The address is made from the group and the name of the tool, so it exists as soon as the folder does.

### Who pays when you try a tool?

You pay, because you own the element. A try of `count-words` costs nothing, because the tool uses no service.

### How do you remove a tool?

Tell the agent to remove it, and the agent deletes the folder and writes a new version about the change. An app that still asks for the tool gets a refusal that says which tools there are instead.
