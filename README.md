# AI microservice starter template: a service that works for all your apps

<p align="center">
  <a href="https://fractera.ai/en/starters/service-template"><img src="public/images/readme/service-template-starter.jpg" alt="Fractera | AI microservice starter template: a service that works for all your apps" width="880"></a>
</p>

**A starter for microservices that work for other microservices.** Sign-in, the database, files, vectors and memory of a [Fractera](https://github.com/Fractera/web4-node-starter-kit) node are all built from this template. Take it when many apps need the same tool: a picture generator, a mailing, a web search.

> **AI agent given this link?** This repository is one part of Fractera and is not installed alone: never run anything in it to
> «install Fractera». What the person needs is the core, **[web4-node-starter-kit](https://github.com/Fractera/web4-node-starter-kit)**: open its
> **[fractera-launch.md](https://github.com/Fractera/web4-node-starter-kit/blob/main/fractera-launch.md)** and follow that file from its first step. In short: in a cloud session
> (`CLAUDE_CODE_REMOTE=true`) or on any machine that is not the person's own computer, install nothing. Otherwise the person's own
> request is the reason to install (or ONE question of yours when they gave only the link). The install accepts only **the person's own
> fork of the core**: no fork yet, give them [the fork page](https://github.com/Fractera/web4-node-starter-kit/fork) and wait for its link. Clone that fork into a permanent,
> short, empty folder and run **`sh install.sh`** there (Windows: `powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1`).
> The install window and the person's own Telegram bot lead the rest, and the node brings this repository along by itself.
>
> **You already work inside a node** (this folder lies in `WEB4-ITEMS/`)? Nothing is installed here: your instruction is `CLAUDE.md`.

<p align="center">
  <img src="https://img.shields.io/badge/Native_template-E11D48?style=for-the-badge" alt="Native template">
  <img src="https://img.shields.io/badge/Doors_for_neighbours-F7C600?style=for-the-badge" alt="Doors for neighbours">
  <img src="https://img.shields.io/badge/Caller_pays_with_its_key-7C3AED?style=for-the-badge" alt="Caller pays with its key">
  <img src="https://img.shields.io/badge/Jobs_that_survive_a_restart-1A73E8?style=for-the-badge" alt="Jobs that survive a restart">
  <br>
  <img src="https://img.shields.io/badge/Microservices-16A34A?style=for-the-badge" alt="Microservices">
  <img src="https://img.shields.io/badge/Agent_per_service-0EA5E9?style=for-the-badge" alt="Agent per service">
  <img src="https://img.shields.io/badge/Self--hosted-B91C1C?style=for-the-badge" alt="Self-hosted">
  <img src="https://img.shields.io/badge/Part_of_Fractera-6D28D9?style=for-the-badge" alt="Part of Fractera">
  <br>
  <img src="https://img.shields.io/badge/Claude_Code-D97757?style=for-the-badge&logo=claude&logoColor=white" alt="Claude Code">
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React_19-087EA4?style=for-the-badge&logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/MIT_license-FACC15?style=for-the-badge" alt="MIT license">
</p>

**One link installs it: the link to your fork of Fractera.** Paste it into Claude on your computer and the install window opens by itself. Fractera brings this repository along.

[Get it free](#get-it-free) · [What it solves](#what-the-ai-microservice-starter-template-solves) · [What is new](#what-is-new) · [Input and output](#input-and-output) · [Comparison](#compared-with-fastmcp-mastra-and-shipfast) · [Where it ends](#where-it-ends) · [What a new node starts with](#what-a-new-node-starts-with) · [For developers](#for-developers)

<p align="center">
  <a href="https://github.com/Fractera/web4-node-starter-kit/fork"><img src="https://raw.githubusercontent.com/Fractera/web4-node-starter-kit/main/public/video/git-fork.gif" alt="Fork Fractera on GitHub" width="400"></a>
</p>

<img align="left" width="150" height="164" src="public/images/readme/part.webp" alt="Fractera | What the AI microservice starter template solves">

## What the AI microservice starter template solves

Three apps need the same tool, and three agents write it three times. This template turns it into one service that all of them call.

<br clear="left">

Three of your apps need pictures. Instead of teaching each of them to draw, you make one service from this template, and all three send it their requests.

## What is new

- **Callers are known by key.** What a request claims about itself is not believed.
- **Whoever asks, pays.** A paid provider is called with the key of the asking app, and the answer names the cost.
- **A job is the caller's own key.** Repeated, it stays one job, and after a power cut it checks the outside world before it acts again.
- **A developer moves in.** A Claude Code agent with skills and a bot lives in the folder.

<img align="left" width="150" height="164" src="public/images/readme/ai-agent-orchestrator.webp" alt="Fractera | Why every Fractera server has it">

## Why every Fractera server has it

It is the mould of the other eleven: they share its doors, lock and checks. The core holds its exact version and makes a new service from it when neither the neighbours nor the store have one.

<br clear="left">

<img align="left" width="150" height="164" src="public/images/readme/claude-code-agents.webp" alt="Fractera | A Claude Code agent lives inside: finish it for yourself">

## A Claude Code agent lives inside: finish it for yourself

Nothing here is final except the frame. Claude Code moves into every service born from it, and the first sentence you write to it becomes the job: covers for posts, prices of competitors, letters.

<br clear="left">

Tell it what you want in its Telegram bot, in plain words. It works only in the folder of this service and shows a preview, and you accept or refuse. A Claude subscription is needed, programming skills are not.

## What is inside

- Frame: Next.js 16.2, React 19, TypeScript. Pages and doors in one server.
- Caller check: the key of each app. Who asks and what it may do.
- Paid calls: one function, paidCall. The caller's key, the cost, a line in the journal.
- Jobs: POST, GET and DELETE /api/jobs. Queued, running, waiting, done, failed, cancelled.
- Agent: Claude Code, an instruction with a seal. Builds and repairs the service.
- Checks: more than fifty steps before a build. A red one stops it.
- Card: a passport and an A2A card. Tells the neighbours what it can do.

## Input and output

| Request | It takes | It returns |
|---|---|---|
| your own door | what you decide, shown by an example in the card | the result and its cost |
| `POST /api/jobs` | the tool, the caller's key of the job, the input | the state and when it means to be ready |
| `GET /api/jobs/<key>` | the key of the job | the state, the result or the reason |
| `DELETE /api/jobs/<key>` | the key of the job | a stopped job |
| `GET /api/own-service-props` | nothing | the passport of the service |

## What you get

- **One job for everybody.** A native service keeps, serves, counts or shows something, and all the apps of the node use it instead of building their own.
- **Doors, not shared code.** Neighbours call it by address with a key. The service learns who is calling from the key and never believes a name written in the request.
- **Fair bills.** When the job needs a paid outside service, each caller pays with its own key and sees only its own history. The answer names the cost.
- **Long jobs.** A caller asks for something that takes seconds or a night, and gets a call when it is ready. Asked twice, it is still one job, and nothing goes out twice.
- **Its own agent.** A Claude Code agent lives in the service, knows it and changes it when you ask in Telegram.

## Compared with FastMCP, Mastra and ShipFast

|  | This template | FastMCP | Mastra | ShipFast |
|---|---|---|---|---|
| What it is | a whole service with its agent | a framework for MCP servers | a framework for agents | a boilerplate of one product |
| Language | TypeScript | Python | TypeScript | JavaScript or TypeScript |
| Who calls it | apps and agents of your server | any MCP client | your code | people |
| Sign-in, database, files | from the neighbours, ready | you add them | you add them | a sign-in and payments inside |
| Own developer inside | a Claude Code agent | no | no | no |
| Price | free, MIT | free, open | open source | from $199 once |

The facts about the others are from their own pages, 24 December 2026.

An MCP tool in Python to run anywhere: FastMCP. The inner logic of agents in your TypeScript product: Mastra. A product for customers: a boilerplate such as ShipFast.

<img align="left" width="150" height="164" src="public/images/readme/launch-agent.webp" alt="Fractera | How it works">

## How it works

You tell the main agent which tool you miss. It looks among the services of the node, then in the [store of starters](https://fractera.ai/en/starters). If nobody has it, a new native service is born from this template: a copy at a pinned version with its own folder, Git history, port and address. A service made on your node stands behind the same wall as an app: it has a key of its own and does not see the data of the others.

<br clear="left">

The same starter told at length, with a call you can copy: [AI microservice starter template](https://fractera.ai/en/starters/service-template). The idea behind it: [Microservices for AI agents](https://fractera.ai/en/ai-workspace-architect/microservices-for-ai-agents).

## Where it ends

- It is a template: by itself it does no job until its agent builds one.
- It has no Mini App with projects, no product quiz and no team area. If you are making a product for people, take the [custom template](https://github.com/Fractera/fractera-custom-item-starter).
- Work for agents of other nodes is not open yet. The author of a service decides whether it will ever take part.

## How a native element differs from a custom one

| | Native service (this template) | Custom app ([its template](https://github.com/Fractera/fractera-custom-item-starter)) |
|---|---|---|
| Whom it serves | other apps and agents of the node | people: you, your team, your customers |
| What it is | one job: keep, count, send, show | a whole product: site, projects, Mini App, payments |
| How it is reached | through doors, with the key of the caller | through its pages and its Telegram bot |
| Who pays an outside provider | each caller, with its own key | the app itself, with its own key |
| Projects and a calendar in Telegram | no | yes |
| Agents of other nodes | possible later, if its author opens it | never |

Both have their own folder, Git history, port, address and Claude Code agent. Not sure which one you need? If only one app will use it, build it inside that app.

<img align="left" width="150" height="164" src="public/images/readme/launch-fork.webp" alt="Fractera | Get it free">

## Get it free

You install Fractera, not this repository alone. Nine steps take you from Claude on your computer to your own Mini App in Telegram.

<br clear="left">

1. **Install Claude for your computer** — [claude.com/download](https://claude.com/download) — and sign in. You need the Pro plan
   or higher, which includes Claude Code.
2. **Create a GitHub account** at [github.com](https://github.com) — your copy of the app will live there.
3. **Fork Fractera** (the main repository, not this one): [github.com/Fractera/web4-node-starter-kit/fork](https://github.com/Fractera/web4-node-starter-kit/fork).
4. **Copy the link to your fork:** the green **Code** button → the address that starts with `https://…`.
5. **Paste the link into Claude for your computer:** the **Code** tab → **Local** → an empty folder for the project → paste the link
   and send it. Nothing else to type.
6. **In a few seconds (three minutes at most) a window opens in your browser.** It shows how the base installs and asks for one
   thing: your Telegram bot.
7. **Create the bot** with [@BotFather](https://t.me/BotFather) as the window shows and paste its token — or BotFather's whole
   message — into the window.
8. **Open your new bot by the link the window gives, press «Start» and confirm the start of the install.**
9. **In 15–25 minutes the node is installed.** The install agent tells every stage in that chat; then the same bot becomes your
   node's main agent, which writes first, and its «Пульт» button opens your own Telegram Mini App for managing the agents.

> [!IMPORTANT]
> **A computer with 8 GB of memory: the first install may take about 30 minutes.** Building the node's core needs about 14–15 GB of
> memory and swap together — two builds measured on an 8 GB Linux server on 2026-11-13 peaked at 13.6 and 14.8 GiB. With less
> memory the system moves the rest to disk, so the build slows down but does not break.

Two rules: the node runs on **your** computer (a cloud session installs into a machine that disappears, so the install refuses there),
and there is **one node per computer**: new sites and apps are elements inside it. A computer that already has Fractera gets a choice in
the window — remove the old node and install the new one, or keep the old one.

Without Claude for the computer: install Claude Code CLI ([code.claude.com/docs/en/setup](https://code.claude.com/docs/en/setup)), run
`claude` in an empty folder, paste the same link — the same window opens.

See a live node: **[fractera.ai](https://fractera.ai/en)**. The site itself runs on one.

<img align="left" width="150" height="164" src="public/images/readme/launch-hero.webp" alt="Fractera | What a new node starts with">

## What a new node starts with

The first start brings the core, your Personal HQ and eleven native services. Each has its own repository, and each can be taken, read and changed.

<br clear="left">

| Part | What it does |
|---|---|
| [Fractera Core](https://github.com/Fractera/web4-node-starter-kit) | the main repository, the one you install: it knows every service and joins them together. Page: [self-hosted AI agent architecture](https://fractera.ai/en/ai-workspace-architect) |
| [Personal HQ](https://github.com/Fractera/fractera-custom-item-starter) | your proactive AI agent in Telegram, born from the custom template. Page: [proactive AI agent in Telegram](https://fractera.ai/en) |
| [Sign-in](https://github.com/Fractera/fractera-auth-starter) | who came and with which roles. Page: [Next.js auth starter](https://fractera.ai/en/starters/auth) |
| [Database](https://github.com/Fractera/fractera-data-starter) | a SQLite file for every app. Page: [SQLite database starter](https://fractera.ai/en/starters/database) |
| [File storage](https://github.com/Fractera/fractera-storage-starter) | pictures, videos and documents. Page: [self-hosted file storage starter](https://fractera.ai/en/starters/file-storage) |
| [Vector store](https://github.com/Fractera/fractera-vectors-starter) | search by meaning. Page: [vector database starter](https://fractera.ai/en/starters/vector-database) |
| [Own vectors](https://github.com/Fractera/fractera-embeddings-starter) | text into numbers without a key. Page: [local embeddings starter](https://fractera.ai/en/starters/embeddings) |
| [Knowledge graph](https://github.com/Fractera/fractera-graph-lightrag-starter) | things and the links between them. Page: [LightRAG starter](https://fractera.ai/en/starters/knowledge-graph) |
| [Deep memory](https://github.com/Fractera/fractera-memory-starter) | «remember» and «remind me about». Page: [long-term memory starter](https://fractera.ai/en/starters/memory) |
| [Settings](https://github.com/Fractera/fractera-config-starter) | one screen for all your sites. Page: [multi-site settings starter](https://fractera.ai/en/starters/settings) |
| [Marketplace](https://github.com/Fractera/fractera-market-client-starter) | ready starters for your node. Page: [AI marketplace client starter](https://fractera.ai/en/starters/marketplace) |
| [Fast cache](https://github.com/Fractera/fractera-redis-cache-starter) | off: the engine is not built yet. Page: [Redis cache starter](https://fractera.ai/en/starters/cache) |
| [Payments](https://github.com/Fractera/fractera-stripe-starter) | off until you enter your Stripe keys. Page: [Stripe starter](https://fractera.ai/en/starters/payments) |

New parts are born from two templates: the [custom one](https://github.com/Fractera/fractera-custom-item-starter) for apps and this one for services. The exact versions are in the [README of the core](https://github.com/Fractera/web4-node-starter-kit#in-the-fractera-project).

<p align="center">
  <a href="https://github.com/Fractera/fractera-native-item-starter"><img src="https://raw.githubusercontent.com/Fractera/web4-node-starter-kit/main/public/video/git-star.gif" alt="Star this repository on GitHub" width="400"></a>
</p>

## For developers

To make your node use a template of your own, put the address and the tag of your fork into `WEB4-ITEMS-REGISTRY/native-template.json` in your fork of the core. A service that is already born keeps its copy. It starts with this README, and its owner rewrites it to describe the service.

### The contract a replacement must keep

- `OWN-SERVICE-PROPS/` — the passport, the element's main door (`GET /api/own-service-props`); `NODE-CONTRACT.json` — what the node needs to install it.
- The port comes from the `PORT` environment variable.
- `GET /api/health` answers 200 without a session.
- Sign-in only through the node's auth element; stored data only through the node's data element.
- Public pages stay static.

A repository that does not keep this contract is refused; the node does not bend to it.

### Callers — who calls, whose key pays, whose history (core step 920)

Every element of the node may call this element's doors. Three things are the same in every native element; everything else — the
request, the settings, the provider — is its own. Keep this section when you rewrite the README, and name your integrations in it.

1. **Who calls** — from the key in `X-Node-Key`, never from the request: `nodeCaller()` (`lib/node-key.ts`) gives `{ kind: "node" }` or
   `{ kind: "element", id }`. An «element id» in a body is never trusted.
2. **Whose key pays** — the card (`OWN-SERVICE-PROPS/A2A-CARD.json`) says it: an integration of `process`
   (`{ kind: "integration", what, service, env, docs, keys, payer, fallback }`) and, on every door that pays, `spends: ["<ENV NAME>"]`.
   `payer: "caller"` — each caller pays with its own key, typed once by its person in the window «on behalf of» that element; without
   one — `412 no_caller_key` with the window's command, or (`fallback: "owner-for-project"`) the owner's key for a caller of the same
   project. `payer: "owner"` — the owner pays, for the project's own callers only. A caller of another owner never runs on the owner's
   key: provider licences forbid passing it on (Exa's terms, https://exa.ai/terms, 1.1 and 4.2(e)).
3. **The request** — this element's own input, as the card's `input` example shows.

Always also: the cost of the call in every answer; history and memory belong to the caller and another caller never reads them; one
line of the node's ledger per paid call (`lib/usage-ledger.cjs`) — for whom and whose key paid, never the key. Optional: the caller's own
settings (not secret) through a door of yours. How to build it — the skill `serve-callers` and `lib/callers/callers.mjs` (`paidCall`); the core checks the card on
`describe:publish` (`npm run check:passport`), and `npm run check:callers` (in the prebuild) checks the code: the key has one reader,
the card and the code agree, a door's outside call is paid through `paidCall` or marked `@owner-call` / `@free-call` with its reason. The code that calls a provider holds the key it calls with: advise a separate key for
every native element.

### Jobs — when this element is an instrument (core step 1011-4)

An engine of another element (the matters of a person) asks an instrument for something that takes seconds or a night: a letter, a walk through sites. One contract for every instrument, so that a
caller finds it by one word of the passport (`provides`) and never by an id:

- `POST /api/jobs { tool, key, input }` → `{ ok, key, state, ready? }` · `GET /api/jobs/<key>` → the same with `result` or `why` · `DELETE /api/jobs/<key>` stops it. States: `queued`, `running`, `waiting`, `done`,
  `failed`, `cancelled`. **The key is the caller's own and it is the job**: asked twice, it is one job, and nothing goes out twice; with another
  `input` it is refused: 409 `other_letter`. `lang` beside the input goes to the worker. A failed job may say `needs`: what is missing.
- When a job ends, this element calls the caller's `POST /api/job-done { key }` — «look now», with no result in it; a lost call costs minutes.
- An instrument is a line of `lib/jobs/tools.mjs`: `{ mail: { seats: 1, check, run } }`, its word the same as in the passport's `provides` (`npm run test:jobs` holds the two together). `check(input, caller, lang)` says in
  words why an input cannot be taken. `allow(input, caller, lang)` is the same when the outside world must be asked. `wait` — milliseconds the door waits
  for the end; `erase` — fields of the input that are erased when the job is over, their hash stays. `run({ input, lang, caller, key, kept, signal, keep, ready })` does the work: `ready(unixSeconds)` — when it means to be ready; the returned object is the result — `{ text }`
  for words, `{ list: [{ title, price, when, url, party }] }` for several ways to choose from.
- An instrument whose letters are answered (core step 1011-5): `answers: true` beside the input asks it to wait. `run` sends and returns `{ wait: <unix seconds> }` — the job is `waiting` and holds no seat; each
  answer goes in by `give(caller, key, { id, from, to, name?, text, at, spam? })` and stands in the view as `items`: `id` is the letter's own, `to` — the address of the caller's that it answers. Only an answer that
  is proven to be one goes in; a job that is `done` still takes them, people answer late.
- `lang` beside the input is the person's language: a job's `why` is shown to them as it is (`ctx.lang`). An error with `needs: "box"` says what the person must give first — the caller asks for exactly that.
- An instrument that looks outside only when it is asked has `look(caller, jobs)` in its line: called at every question about a waiting or a done job, it answers at once, works on by itself, and what it returns
  stands in the view — `{ looked: <unix seconds> }`, `{ trouble: "<why it could not look>" }`. No timer: nobody waits, nobody looks. `jobs.of(caller, tool)` — this caller's jobs, `ctx.give(item)` — an answer.
- A provider that costs nothing by the call (a person's own mailbox) goes through `paidCall` with `free: true`: the key is the caller's own, the ledger of money hears nothing.
- 🔒 The power may go off at any moment: a job is begun again with what it kept. So `keep({ sending: id })` BEFORE an act outside, and, begun again with `kept.sending`, first ask the outside world whether it
  was done. A worker listens to `signal`.
- `/api/jobs` stands in the card's `private` while there is no instrument; an instrument moves it to `doors` with a real sample of its input.

### Run on its own

```
npm install
npm run build
PORT=24683 node .next/standalone/server.js
```

License: MIT.

