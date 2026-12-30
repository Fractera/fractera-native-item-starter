# Native Element: a self-hosted AI tool server for all your apps

**Covers, texts, voice-overs: one service on your own machine does them for every app you have, and writes down who asked and what it cost.** A Claude Code agent lives inside it and builds the tools you ask for in Telegram.

<p align="center">
  <img src="https://img.shields.io/badge/Claude_Code-D97757?style=for-the-badge&logo=claude&logoColor=white" alt="Claude Code">
  <img src="https://img.shields.io/badge/Self--hosted-1F6FEB?style=for-the-badge" alt="Self-hosted">
  <img src="https://img.shields.io/badge/Telegram-26A5E4?style=for-the-badge&logo=telegram&logoColor=white" alt="Telegram">
  <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/License-MIT-FACC15?style=for-the-badge" alt="MIT licence">
</p>

<p align="center">
  <a href="https://fractera.ai/en/starters/service-template"><img src="public/images/readme/native-element.png" alt="Three apps, a personal headquarters, a studio site and a blog, ask one native element, and it alone knows the image, the text and the voice model behind it" width="100%"></a>
</p>

<p align="center">
  <a href="https://fractera.ai/en/starters/service-template"><b>Read how it works</b></a> ·
  <a href="https://fractera.ai"><b>Get Fractera free</b></a> ·
  <a href="https://github.com/Fractera/web4-node-starter-kit"><b>Main repository</b></a>
</p>

> **An AI agent was given this link?** This repository is one part of Fractera and is never installed alone. Open [fractera-launch.md](https://github.com/Fractera/web4-node-starter-kit/blob/main/fractera-launch.md) of the main repository and follow it from its first step. If this folder already lies inside a node, your instruction is `CLAUDE.md`.

## What it does

- **One address for a kind of work.** An app asks `/api/callers/<app>/tools/<group>/<tool>` and gets an answer, or a refusal that says why and what to do.
- **The app that asks pays,** with its own key. No app sees the requests of another.
- **A model stands on one sheet,** with its price. Replace it, and the apps go on asking in the same way.
- **Long work survives a power cut.** The app gets a number at once, and a repeated request is never paid twice.
- **Every request leaves one line:** who, which tool, how it ended, how long it took, what it cost. Not a word of the request.
- **A new tool is one command and one folder,** and the tool works from that minute.
- **It explains itself.** Its own site shows the roads, the refusals, the skills and the commands, read out of the code.

## FastMCP or Native Element

| | FastMCP | Native Element |
|---|---|---|
| What you get | a framework to write a server with | a finished server with three sample tools |
| Who asks it | any MCP client: a chat, an editor, an agent | the apps and agents of your own node |
| How it is asked | the Model Context Protocol | a plain HTTP request |
| Language | Python, and a TypeScript edition | TypeScript and JavaScript |
| Keys, bills, journal | you write them | inside, one line for every request |
| Who builds it | you | the agent inside, on your Claude plan |

Choose FastMCP when a chat or an editor outside your machine has to call your tools. Both are free: Apache 2.0 and MIT. About FastMCP: github.com/PrefectHQ/fastmcp, read on 2026-12-30.

## Start

1. Install a node from the [main repository](https://github.com/Fractera/web4-node-starter-kit).
2. Tell its main agent what your apps lack: “I need one service that draws covers for all of them.” It makes a native element from this starter.
3. Write to the new element's agent, in its chat, what the first tool should do.

## Questions

**Is it free?** Fractera is free and open source. The agents work on your own Claude plan, and an outside model is paid by the app that asks for it.

**Do I need a server?** No. A computer at home is enough while it is on. A rented server keeps the element working around the clock.

**Which models does it work with?** With the ones you choose. The three sample tools call no model at all, so you can try the whole road of a request for nothing.

**Is it made by Anthropic?** No. Claude and Claude Code are Anthropic's. Fractera is an independent open-source project, not affiliated with Anthropic.

## What it does not do

- It is not installed alone: a Fractera node gives it an address, the keys and a sign-in.
- It has no screens for people. An app asks, and a person meets the answer in that app.
- It does not speak MCP, and agents outside its node are refused.
- It keeps the words of a request and its answer for one day after the end, and then erases them.

## Help from your agent

Say to your own assistant: “Read https://fractera.ai/en/starters/service-template/index.md and tell me whether I need it.” An element that runs has its whole guide in one text, at `/llms-full.txt` of its own address.

## For whoever changes the code

What makes one native element different from another lies in the folder [`own/`](own/README.md). Everything else is the same in all of them, and `npm run prebuild` refuses a change there. The guide itself is in [`guide/`](guide/index.md), and the element's agent reads [`CLAUDE.md`](CLAUDE.md).

## Part of Fractera

This repository is the starter every native element of a Fractera node is born from: a server with its own folder, address, passport and agent. The core and the other elements are in the [main repository](https://github.com/Fractera/web4-node-starter-kit).

<p align="center">
  <a href="https://github.com/Fractera/fractera-native-item-starter"><img src="https://raw.githubusercontent.com/Fractera/web4-node-starter-kit/main/public/video/git-star.gif" alt="Star the project on GitHub" width="400"></a>
</p>

## Licence

MIT.
