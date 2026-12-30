---
name: Under the hood
title: What an AI Microservice Is Made Of
heading: What a native element is made of
answer: A server, a folder with its own tools, an agent and the data of the apps. This part is for whoever wants to look inside or to change something.
order: 800
changed: 2026-12-30
next: /under-the-hood/architecture, /under-the-hood/instructions, /under-the-hood/skills, /under-the-hood/scripts
---
## Four parts

```tree
The server | One program on the node's machine. It answers the apps and shows this guide.
The folder own | The tools, the engines, the pages and the versions that make this element different from every other one.
The agent | Claude Code with the instruction and the skills of this element. It works inside the element's folder.
The data | The journal, the keys and the files of the apps. They lie outside the code, so an update never touches them.
```

## What is shared and what is yours

All native elements have the same roads, the same refusals and the same journal. An app that has learnt to talk to one of them can talk to any other, and what is fixed in the starter is fixed for all.

Everything that makes your element special lies in one folder, `own`. The agent writes there, and an update of the starter leaves it alone.

[Architecture](/under-the-hood/architecture) shows both parts folder by folder. [The instruction](/under-the-hood/instructions) is what the agent is told, word for word. [Skills](/under-the-hood/skills) are what it can do, and [Commands](/under-the-hood/scripts) are what it does it with.

## In short

- A native element is one server with one agent.
- The common part is the same everywhere, and the folder `own` is yours.
- Code and data are kept apart.

## Questions

### Do I have to look in here to use the element?

No. The apps talk to the element by themselves, and you talk to its agent. This part is for the day when you want to know why something is where it is.

### Can I change the files by hand?

Yes. They are ordinary files of a repository, and it lies on the node's machine. Work inside the folder called own, since everything else is replaced by an update.

### Can the agent of one element change another one?

No. It works in the folder of its own element. When it needs something from a neighbour, it asks the neighbour's door.
