---
name: Commands
title: npm Commands of an AI Microservice, One by One
heading: Every command of a native element
answer: Whatever the agent does to this element is a command with a name. The list says what each one takes and gives, and you can run them yourself.
order: 40
changed: 2026-12-30
next: /under-the-hood/architecture, /build
---
## How a command is run

A command is run in the folder of the element. The words after the two dashes go to the command:

```
npm run tool:try -- pictures/cover
```

The last line begins with a word in capitals between equals signs, for example `===TOOL_ANSWERED===`. A person reads what follows it, and a program reads the word.

{{commands}}

## In short

- A command does one thing and says how it ended.
- A check is a command too: it names the file and says what to do.
- A build runs all the checks first.

## Questions

### Do I have to run any of them?

No. The agent runs them when you ask for something in its chat. The list is for the day when you want to know what it has run, or to do it by hand.

### What happens when a check is red?

Nothing is built, and the site stays as it was. The check says which file is wrong and what would put it right.

### Can a command be missing from this list?

No. The list is kept in `scripts/registry.json`, and a command that is not in it stops the build.
