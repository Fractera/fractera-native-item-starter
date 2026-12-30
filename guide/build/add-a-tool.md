---
name: Add a tool
title: How to Add a Tool to an AI Tool Server, Step by Step
heading: How to add a tool
answer: One command writes a folder with a tool that already works. Then the agent says on its sheet what it takes, writes the work and tries it.
order: 10
changed: 2026-12-30
next: /build/add-an-engine, /how-it-works/groups-and-tools, /stay-in-control/versions
---
## Say what it should do

> “Add a tool that writes a short letter from a few facts.”

Two things decide the rest: what an app sends and what it wants back. If you did not say them, the agent asks.

## One command writes the folder

```
npm run tool:add -- texts letter "Writes a short letter from a few facts"
```

```tree
own/tools/texts/letter
  tool.json | the sheet: what the tool takes and what it gives
  run.mjs | the work
  examples.json | a request that works, with its answer
  README.md | when to use the tool
own/skills/letter
  SKILL.md | how to ask for it in the chat
```

From this minute the tool works: it gives back the text it was sent. Its address is made of its folders, so there is nothing else to connect.

## The sheet says what the tool takes

```
"input": {
  "type": "object",
  "required": ["to", "facts"],
  "properties": {
    "to": {
      "type": "string",
      "maxLength": 80,
      "description": "whom the letter is for"
    },
    "facts": {
      "type": "array",
      "maxItems": 10,
      "description": "what the letter must say, a line each"
    }
  }
}
```

Every request is held against the sheet before the work begins, so the script never meets a field it does not know. A wrong request is refused in the words of the sheet:

```exchange
An app forgot the facts
POST /api/callers/hq/tools/texts/letter
{ "input": { "to": "Vera" } }
---
refused | Nothing was begun and nothing was paid
422
{
  "ok": false,
  "refusal": {
    "code": "bad_request",
    "whose": "asker",
    "why": "input.facts is missing: what the letter must say, a line each",
    "todo": "Fix what “why” names and send it again."
  }
}
```

## The script does the work

```
export async function run({ input: { to, facts } }) {
  const said = facts.map((f) => `${f}.`).join(' ')
  return { text: `Dear ${to},\n\n${said}\n\nYours` }
}
```

This tool is made of code alone. A script gets more than the input when it needs it:

| In the script | What it is for |
|---|---|
| `engine(ask)` | Calls the service named on the sheet |
| `at`, `tz` | The moment and the time zone of the person the work is for |
| `file(name, bytes, type)` | Adds a file to the answer |
| `keep(done)` | Writes down what a power cut must not lose |
| `event(name, note)` | Tells the app about a step of a long work |

[Long work](/how-it-works/long-work) shows the last two in action. A script never learns who asks, so it treats every app alike.

## Try it before anything is built

```
npm run tool:try -- texts/letter --write
```

The command leads the first example along the whole road of a request: the sheet, the key, the engine, the answer.

```
{
  "ok": true,
  "number": "letter-1",
  "state": "done",
  "answer": {
    "text": "Dear Vera,\n\nThe ice held. Three smelts and a frozen thermos.\n\nYours"
  },
  "cost": { "micros": 0, "payer": "nobody" },
  "ms": 10,
  "version": "1.0.0"
}
```

With `--write` the answer is put into the examples. So an example is always something that has really happened.

## Ask for it in the chat

The first command wrote a skill too, so the agent already knows the tool:

> “Write a letter to Vera: the ice held.”

The agent asks by the same door an app uses. The answer, the price and the line in the journal are the same. It fills in two parts of the skill, what can be done and what cannot be done yet. [Skills](/under-the-hood/skills) shows the rest.

## Tell the apps

```
npm run own:version -- 1.1.0 "A letter from a few facts"
```

The agent fills in the page of the version: what is new, why, how it was proven and how to go back. Without this page the element is not built. [Versions](/stay-in-control/versions) shows what the apps read.

## In short

- One command adds a tool, and it works at once.
- The sheet checks every request before the script sees it.
- A tool is tried along the whole road without a build.
- The apps learn about it from the page of a version.

## Questions

### What if the work takes minutes?

The app gets a number at once and comes back for the answer, or it is told when the work ends. The script writes down every finished part, so after a power cut it goes on from the next one.

### Does a new tool need a new address?

No. The address is made of the group and the tool, so it is there as soon as the folder is.

### Who pays for a try?

The owner of the element. A try is written down among the paid calls of the node like any other call.

### How do I remove a tool?

Tell the agent. It deletes the folder and writes a version about it. An app that still asks for the tool hears that there is no such tool and what there is instead.
