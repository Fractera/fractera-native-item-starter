---
name: Under the hood
title: What an AI Microservice Is Made Of
heading: What is inside a native element?
answer: A native element has a server, a folder called own, an agent and the data of your apps. Read this part to understand or change it.
order: 800
changed: 2027-01-02
next: /under-the-hood/architecture, /under-the-hood/routes, /under-the-hood/requests, /under-the-hood/build
---
## What are the four parts?

A native element is one program of your node, with its own folder, site and agent. The node is the computer or the server where Fractera is installed.

If you want to look inside or change something, start with these four parts:

```tree
The server | One program on your node that answers the apps and shows this guide.
The folder own | The tools, services, pages and versions that make your element different from others.
The agent | Claude Code that lives in the element, with its instruction and skills.
The data | The records, the keys and the files of the apps, kept apart from the code.
```

At the start, your element has no tools. When you ask the agent for a tool, it works inside the folder of this element.

The data lies outside the code, so an update of the starter never touches it.

## What is shared and what is yours?

All native elements use the same form of address, the same refusals and the same kind of record. An app that can talk to one element can therefore talk to any other.

The common part comes with the starter, so a correction there applies to all elements. The folder `own` belongs to your element, and an update leaves this folder unchanged.

## Which page answers your question?

The first pages show what the element is made of:

- [Architecture](/under-the-hood/architecture) shows the folders and files.
- [Routes](/under-the-hood/routes) lists every address and who uses it.
- [The instruction](/under-the-hood/instructions) shows word for word what the agent is told.
- [Skills](/under-the-hood/skills) describes what the agent can do.
- [Commands](/under-the-hood/scripts) describes what the agent uses to do its work.

If you write an app that sends requests, read these pages:

- [A request, step by step](/under-the-hood/requests) follows one request to its answer.
- [Groups and tools](/under-the-hood/groups-and-tools) says how an app learns what to send.
- [Services, keys and who pays](/under-the-hood/services-and-keys) explains the cost of a request.
- [Refusals](/under-the-hood/refusals) names every reason and the next step.
- [Long work and events](/under-the-hood/long-work) is for work that takes minutes.

To control the element or to change it, use these:

- [Usage and cost](/under-the-hood/usage-and-cost) says who used the element and what it cost.
- [Versions](/under-the-hood/versions) explains how to change a tool and how to go back.
- [Build your own](/under-the-hood/build) leads from the starter to an element of your own.
- [Add a tool](/under-the-hood/add-a-tool) and [Connect a service](/under-the-hood/connect-a-service) are two parts of that work.
- [Write its guide](/under-the-hood/write-its-guide) is about the pages of this site.

## In short

- A native element is one server with one agent.
- The common part is the same in all native elements.
- The folder `own` is yours, and an update does not change it.
- The data is kept apart from the code.

## Questions

### Do I have to look inside a native element to use it?

No, your apps send requests to the element by themselves, and you talk to its agent. Look inside when you want to know where something is and why.

### Can I change the files of a native element by hand?

Yes, they are ordinary files of a repository on your node, the computer or server where Fractera is installed. Make your changes in the folder `own`, because an update of the starter replaces almost all other files.

### Can the agent of one native element change another element?

No, the agent works only in the folder of its own element. If it needs something from another element, it sends a request to the address of that element.
