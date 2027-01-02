---
name: Commands
title: npm Commands of an AI Microservice, One by One
heading: Which commands a native element has
answer: Each command of a native element does one thing, and its last line tells you how the command ended.
order: 40
changed: 2027-01-02
next: /under-the-hood/architecture, /under-the-hood/build
---
## How to run a command

The commands of a native element are named actions that you run in the folder of the element. A native element is one program on your node, which is the computer or server where Fractera is installed.

The words after the two dashes go to the command, as in this example with a tool named `count-words`:

```
npm run tool:try -- texts/count-words
```

A new element has no tools, so this example works after you add the tool `count-words`. The last line of the answer begins with a word in capitals between equals signs, for example `===TOOL_ANSWERED===`.

You read the text after the word, and a program reads the word itself.

## The commands of every native element

These commands come with the starter. The list shows what each of them takes and what it gives:

{{commands}}

## The commands of this element

These commands exist only here, for work that no other element has:

{{own-commands}}

## In short

- You run a command in the folder of the element.
- The words after the two dashes go to the command.
- The last line says how the command ended.
- A build runs all the checks first.

## Questions

### Do I have to run the commands of a native element myself?

No, the agent, which is Claude Code in the element, runs them when you ask for something in its chat. You can also run any command by hand in the folder of the element.

### What happens when a check fails before a build?

The element is not built, and its site stays as it was. The check says which file is wrong and how to correct it.

### Can a command of a native element be missing from the list of commands?

No. The commands of every native element are listed in the file `scripts/registry.json`, and those of this element in a second file in the folder `own`. If a command is in neither of them, the build stops.
