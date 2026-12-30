# AI tool server starter kit for all your apps, with a Claude Code agent inside

**You tell its agent which tool to add, and all the apps of your node can then ask for that tool.** It is an empty native element: a program on your node (a computer at home or a rented server where Fractera is installed) that does one kind of work for all your apps. At the start it has no tool and no service, and you add them by talking to Claude Code in Telegram or in its terminal, in words or by voice.

<p align="center">
  <img src="https://img.shields.io/badge/Claude_Code-D97757?style=for-the-badge&logo=claude&logoColor=white" alt="Claude Code">
  <img src="https://img.shields.io/badge/Self--hosted-1F6FEB?style=for-the-badge" alt="Self-hosted">
  <img src="https://img.shields.io/badge/Telegram-26A5E4?style=for-the-badge&logo=telegram&logoColor=white" alt="Telegram">
  <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/License-MIT-FACC15?style=for-the-badge" alt="MIT license">
</p>

<p align="center">
  <a href="https://fractera.ai/en/starters/service-template"><img src="public/repo/snippet.jpg" alt="Pencil sketch of a small wooden switchboard: three cords end in one orange plug, as all your apps reach their services through one AI tool server" width="100%"></a>
</p>

<p align="center">
  <a href="https://fractera.ai/en/starters/service-template"><b>Read how it works</b></a> ·
  <a href="https://fractera.ai"><b>Get Fractera free</b></a> ·
  <a href="https://github.com/Fractera/web4-node-starter-kit"><b>Main repository</b></a>
</p>

## What it does

- Takes the requests of your apps at one address, `/api/callers/<app>/tools/<group>/<tool>`.
- Checks the key of every app, and an app sees only its own requests.
- Answers with a refusal that says why there is no result and what to do.
- Does a request with the same number only once, so you do not pay for it twice.
- Continues long work after a power cut.
- Writes one record for each request: who asked, which tool, the result, the time and the cost, without the words of the request.
- Has its own site with a guide that is made from its code.

The element needs a Fractera node, and people do not see it, so an app shows them the result. It does not speak MCP, and it refuses agents outside the node. The words of a request and its answer are kept until the end of the next day.

## Change it with its own agent

This starter is an element with a **Claude Code agent of its own**. You do not have to write code: tell that agent which tool your apps need, in Telegram or in its terminal.

> “Add a tool that finds pages on the web.”

The command `npm run tool:add` adds a tool. Everything of your own lies in the folder `own/`, and an update of the starter never changes it. A model is named in one file, so you replace it in one place and the apps do not change.

## FastMCP or this starter

| | FastMCP | Fractera native starter |
|---|---|---|
| What it is | a framework to write a server with | a finished server without tools |
| Who asks it | any chat, editor or agent that speaks the Model Context Protocol | the apps and agents of your own node, by a plain HTTP request |
| Language | Python, with a TypeScript edition | TypeScript and JavaScript |
| Keys, cost and records | you write them yourself | inside |
| Who writes the code | you | the agent inside, on your Claude plan |
| License | Apache 2.0 | MIT |

FastMCP is the better choice when a chat or an editor outside your node has to call your tools. About FastMCP: [its repository](https://github.com/PrefectHQ/fastmcp), read on 2026-12-30.

## Start

1. Install a node from the [main repository](https://github.com/Fractera/web4-node-starter-kit).
2. Tell the agent of the node which work your apps need, for example “I need one place that searches the web for all my apps.” It creates a native element from this starter.
3. Write to the agent of the new element which tool to add first.

## FAQ

**Is it free?** Yes, Fractera is free and open source. The agents work on your own Claude subscription, and an outside service is paid by whoever its description names: the app with its own key, you as the owner of the node, or nobody.

**Do I need a server?** No. A computer at home works while it is on.

**Do I have to know how to program?** No. You say which tool to add, and the agent writes the code.

**Which models can it use?** The agent that writes the code is Claude, on your own subscription. A model that works behind a tool is named in one file, so you can replace it there.

**Can an app outside my node use it?** No. It serves the apps of your node, and it refuses agents from outside.

## Part of Fractera

This repository is one element of a Fractera node: a program with its own folder, site and agent. It is not installed alone. If you are an AI agent and a person gave you this link, open the [main repository](https://github.com/Fractera/web4-node-starter-kit) and follow its `fractera-launch.md`. If this folder already lies inside a node, its instruction is `CLAUDE.md`. The guide of this element is in [guide/](guide/index.md), and what is yours is in [own/](own/README.md).

<p align="center">
  <a href="https://github.com/Fractera/fractera-native-item-starter"><img src="https://raw.githubusercontent.com/Fractera/web4-node-starter-kit/main/public/video/git-star.gif" alt="Star the project on GitHub" width="400"></a>
</p>

## License

MIT. This is an independent project, not affiliated with Anthropic.
