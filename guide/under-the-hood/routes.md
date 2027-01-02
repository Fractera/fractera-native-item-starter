---
name: Routes
title: Every Address of an AI Microservice and Who Uses It
heading: Which addresses does this element have?
answer: The element has pages for people and addresses for programs. Apps use one group of addresses, and the node uses most of the others.
order: 15
changed: 2027-01-02
next: /under-the-hood/requests, /under-the-hood/architecture
---
An address says where a page opens or where a program sends a request. All addresses of this element begin with the address of this site.

## The pages

The list shows every page of this site and the question it answers:

{{pages}}

The place of a file in the folder `guide` or `own/guide` is the address of its page.

## The addresses for programs

Each line names what an address takes and what it does. A word in angle brackets, such as `<app>`, is replaced with a real name:

{{routes}}

The words come from the first lines of the code of each address, so the list is always the one of the working version.

## Who is let in

The check of a key goes before any work, and it depends on who asks:

| Who asks | What the element checks |
|---|---|
| An app of your node | The key that the node gave this app, and the name of the app in the address |
| The node itself | The key of the node |
| A visitor or a search engine | Nothing: the pages and the texts for agents are open |
| An agent of another node | Nothing: every request is refused |

An app that names another app in the address is refused, so no app reads the requests of another.

## Adding an address

A new tool needs no new address, because its group and its name become the end of an address that is already there.

If apps used other addresses before the element had tools, the agent keeps them in the folder `addresses` inside `own`. An old request then goes to a tool, and the answer leaves in its old form.

## In short

- People use the pages, and programs use the addresses under `/api`.
- An app sends requests only under `/api/callers` and its own name.
- A new tool gets its address from its group and its name.

## Questions

### Which address does an app need to begin?

An app begins with `/api/contract`. This address tells an app everything that the element can do, with an example for each tool.

### Can somebody from the internet send a request to a tool?

Without a key of your node every request to a tool is refused. The pages of the site stay open to all visitors.

### Where do I get the whole guide as one text?

Open `/llms-full.txt` or press “Download the guide” on any page. The file holds all pages, and you can give it to an AI of your choice.
