---
name: Skills
title: AI Agent Skills: What a Native Element Does by a Phrase
heading: What the agent does when you ask it in the chat
answer: You write in your own words, and a skill tells the agent how to do that work. Some skills are in every native element, others only in this one.
order: 30
changed: 2027-01-02
next: /under-the-hood/scripts, /under-the-hood/add-a-tool
---
## Ask this element in the chat

A skill is one page that the agent reads when you ask for the work it describes. The agent is Claude Code that lives in the element, which is one program with its own folder, site and agent.

You ask in your own words and in your own language. For a tool that counts words, you can write:

> “How many words are in this text?”

The agent opens the skill and sends a request to the same address as an app, which is an element that uses this one. So the answer, the cost and the record of the request are the same for you and for an app.

## The five parts of a skill

The tree shows the five parts that every skill of a tool has:

```tree
When | the phrases that the skill is meant for
What can be done | the work that the tool does today
What cannot be done yet | the requests that the agent refuses before the work
The command | the one command that asks the tool
What to say | the way the result or the refusal reaches you
```

A tool without a skill stops the build, because you could not ask for that tool in the chat.

## The skills of every native element

These skills come with the starter and are the same in every native element:

{{skills}}

## The skills of this element

These skills exist only here, one for each tool of this element:

{{own-skills}}

## In short

- An app can ask every tool, and you can ask it by a phrase in the chat.
- The agent reads a skill only when the work needs it.
- The skills of every native element come with the starter, and its update renews them.
- The skills of this element grow with its tools, and no update changes them.

## Questions

### Do I have to know the names of the skills of a native element?

No, you do not have to know them. You say what you want in your own words, and the agent finds the skill by its purpose.

### Can I add a skill of my own to a native element?

Yes, you can, and a skill is also written together with every new tool. A skill made by other people comes through the main agent of your Fractera installation, which reads the skill before letting it in.

### Why are the instructions for the agent split into separate skills?

The agent reads everything it holds in mind again with every answer, and you pay for that reading. A skill is opened only for its own work, so its text adds cost only during that work.
