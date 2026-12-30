---
name: The instruction
title: AI Agent Instructions: What a Native Element's Agent Is Told
heading: What the agent of a native element is told
answer: The agent reads two texts at the start of every session. One is the same in every native element. The other says who this element is and what only it does.
order: 20
changed: 2026-12-30
next: /under-the-hood/skills, /stay-in-control
---
## Two texts, and laws for building

```tree
CLAUDE.md | The common part. An update of the starter replaces it whole.
own/INSTRUCTION.md | The part of this element alone. No update touches it.
.claude/modes | The laws of building. Only a session that changes the element reads them.
```

The two texts are short on purpose, for the agent reads them again with every answer. A detail waits in a [skill](/under-the-hood/skills) or on a page of this guide until it is needed.

The node adds three things of its own to every session: the character its agents share, the memory of earlier talks and the commands you can give in the chat.

## The common part, word for word

{{instruction}}

## The part of this element, word for word

{{own-instruction}}

## How the two texts are kept true

An instruction that names a command which is gone sends the agent down a dead road. So before every build one check reads both texts, the laws of building and every skill. Each command, file and skill they name has to exist, or nothing is built.

```
npm run check:instruction
```

## In short

- The common part says how every native element works.
- The own part says what comes in, what goes out and in which order.
- What the agent is told is shown here whole, straight from its files.

## Questions

### Can I change what the agent is told?

Yes. Tell it in its chat what should be different. It writes the change into its own part, and from the next session on it works by it.

### What if my wish is against the common part?

The common part wins. The agent says so and offers a way that fits.

### Why does the own part name no roads and no files?

They change more often than the meaning. The roads stand in this guide and what a tool takes stands on its sheet, both written out of the code itself. The instruction says what the element does and why.
