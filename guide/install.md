---
title: How to Install an AI Tool Server on Your Own Node
heading: How do you install %NAME%?
answer: Install Fractera on your computer or server once. Then ask the agent of your node for the element, and it makes the folder, the address and the site.
changed: 2027-01-02
next: /set-up, /how-it-works, /under-the-hood/build
---
%NAME% is an element, one program that works on a Fractera node. The node is the computer or the server where Fractera is installed, so the node comes first and the element second.

```road
asks | You install Fractera | You do this once. All elements live on the same node.
asks | You ask for the element | You write to the agent of your node in your own words.
works | The node makes a place for it | The element gets a folder, an address, a site and an agent of its own.
back | You check that it answers | The element says at one address that it works and which version is running.
```

## Install Fractera once

If Fractera already works on your computer or server, go to the next step.

Fractera is installed by Claude Code from your own copy of its repository. Make a fork of [the Fractera repository](https://github.com/Fractera/web4-node-starter-kit) on GitHub, then give the link to the fork to Claude Code on your computer and write:

> “Install Fractera on this computer.”

A window with the installation opens in your browser and leads you from there. The page of the repository describes every step.

## Ask the agent of your node

The agent of your node is the one you write to in Telegram or in the terminal of Fractera. It knows two ways to get an element.

If you want an element that somebody has already made, ask for it in the Fractera Marketplace:

> “Find %NAME% in the Marketplace.”

The agent answers with what the Marketplace has: the price and the link to the page of its author. If nothing there fits your words, the agent says so. Nothing is bought or installed before you press the button in the Marketplace.

If you want to start from an empty element and build your own, name the work it should do:

> “Create a native element that finds pages on the web for all my apps.”

The new element is a copy of the starter with no tools. [Build your own](/under-the-hood/build) describes the way from there.

## Check that it answers

An installed element answers at the address `/api/health`. The sample is the answer of a native element on 2 January 2027, and the sign … marks what was left out:

```exchange
You open the address in a browser
GET /api/health
---
The element says that it works
200
{
  "ok": true,
  "builtAt": "2027-01-02T13:33:57.065Z",
  "mode": "production",
  …
}
```

The field `builtAt` is the time when the working version was made, in world time (UTC). You do not have to read it yourself: the agent of your node checks the same address when you ask whether the element works.

## In short

- Fractera is installed once, and every element lives on the same node.
- You ask the agent of your node for a ready element or for an empty one.
- The address `/api/health` says that the element works.

## Questions

### Do I need a server to install a native element?

No, a computer at home is enough. The element answers while the computer is on and has the internet, so a rented server is better for apps that must always work.

### Can I install a native element without Fractera?

No. The node gives the element its address, its keys and its sign-in, and without them the element cannot tell which app asks.

### How do I turn an installed element off?

Ask the agent of your node to turn the element off. Its folder and its data stay, and the apps get no answer from it until you turn it on again.
