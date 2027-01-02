---
name: The instruction
title: AI Agent Instructions: What a Native Element's Agent Is Told
heading: What is the agent told, and how do you change it?
answer: At the start of every session the agent reads two texts, one common and one about this element. To change the second, tell the agent in its chat.
order: 20
changed: 2027-01-02
next: /under-the-hood/skills, /under-the-hood/usage-and-cost
---
## The two texts

The instruction is what the agent reads about its work: a common part and a part about this element. The agent is Claude Code that lives in the element, one program with its own folder on your node. The node is the computer or the server where Fractera is installed.

The tree shows where each text is kept and where the laws of building are:

```tree
CLAUDE.md | The common part, which an update of the starter replaces whole
own/INSTRUCTION.md | The part of this element alone, which no update touches
.claude/modes | The laws of building, read only by a session that changes the element
```

To change what the agent is told, tell it in its chat what should be different. The agent writes the change into `own/INSTRUCTION.md` and works by it from the next session on.

The two texts are short on purpose, because the agent reads them again with every answer. A detail stays in a [skill](/under-the-hood/skills) or on a page of this guide until the agent needs it.

The node adds three things to every session: the character of its agents, the memory of earlier conversations and the commands of the chat.

## The words of the instruction

The instruction is written for the agent and uses short words of its own, so the table gives their meaning:

| Word in the instruction | What it means in this guide |
|---|---|
| `sheet` | the description of a tool or a service |
| `engine` | a service behind a tool |
| `road` | the address or the steps of a request |
| `line of the journal` | the record of a request |
| `architect` | you, the owner of the node |

## The common part, word for word

The text below is the same in every native element:

{{instruction}}

## The part of this element, word for word

The text below says who this element is and what only this element does. A part of it can be private, and then this page says that the part is there and does not show it:

{{own-instruction}}

## How the texts stay true

A check before every build reads both texts, the laws of building and every skill. Each command, file and skill that they name has to exist, otherwise nothing is built.

You can also run the check yourself with this command:

```sh
npm run check:instruction
```

## In short

- The common part says how every native element works.
- The part of this element says what comes in, what goes out and in which order.
- To change the part of this element, tell the agent in its chat.
- A check before every build finds a command, file or skill that is missing.

## Questions

### Can I change what the agent of a native element is told?

Yes, you can tell the agent in its chat what should be different. The agent writes the change into the part of its own element, and from the next session on it works by it.

### What if my wish is against the common part of the instruction?

The agent follows the common part, because it is the same in every native element. The agent tells you about the conflict and offers a way that fits.

### Why does the part about one element name no addresses and no files?

Addresses and files change more often than the meaning of the element's work. The instruction therefore says what the element does and why. The addresses are in the guide of the element, and the fields of a tool are in its description.
