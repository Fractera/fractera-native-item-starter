# OWN-SERVICE-PROPS: what this element tells the node and other agents about itself

The passport is how the element is found and understood from outside its folder. The core reads it into its registry, and anybody may ask for
it: `GET /api/own-service-props`, no key. So there is never a key in it, not even the name of one.

| File | What it holds |
|---|---|
| `OWN-SERVICE-PROPS.json` | the passport: only what the agent or the person knows |
| `A2A-CARD.json` | the card for other agents: skills with examples, the doors, the links with neighbours; its name and version come from the passport and `package.json` when it is served at `/.well-known/agent-card.json` |
| `A2A-GUARD.json` | what an outside agent may never get in an answer |
| `CRON.json` | what this element can run by a clock; the calendar itself is data, `data/cron.json` |
| `server.ts` | the door: the file and what is computed at the moment of the request |

## The rule for a field

A field stands here when both are true: somebody outside needs it to find this element or to decide to work with it, and it cannot be read
from the element's own files. Building is common to every element, so it is never told here; the job this element was made for is.

## The fields of the file

| Field | Who writes it | What it says |
|---|---|---|
| `id` | birth | the permanent name for the core and for other elements: the name and the address may change, `id` never does |
| `name` | the agent | the name a person would say |
| `shortDescription` | the agent | up to 500 letters: the task it solves and for whom; a search looks here first |
| `longDescription` | the agent | up to 10 000 letters: what it does, how to work with it, what it does not do |
| `accepts`, `returns` | the agent | an example of what it is sent and of what it gives back |
| `elementType` | the starter | `native`: a service that works for the other elements of the node |
| `framework`, `isFracteraArchitecture` | the starter | what it is built with, and that the roads of this starter can be relied on |
| `designSkill`, `design` | the agent, by the approved design | how its site looks and why |
| `visibility` | the person | `network`: seen outside the node; `node`: through the internet it answers as if it were not there |
| `network` | the author | `{ a2a, why }`: was it made to work for agents of other nodes, and the reason in one line |
| `calls` | the starter, then the agent | the elements it works with; given only to those who show the node's key |
| `messengers` | the starter | the ways to talk to it: `h2a`, a person with this agent |
| `power` | the author | is it on by default, and does a call wake it |
| `repository` | the author | where its code lives |

An element comes into `calls` by an agreement alone: the two agents settled an API (i2i), and the work that uses it goes into the same
commit. The link itself, with its method and address, stands in `A2A-CARD.json`, `consumes`; `npm run check:a2a-card` refuses a link
without them. `calledBy` is the other direction, the door reads it from the node's own journal.

## What the door adds at the moment of the request

`skills`, `tools` (from `own/tools/registry.json`), `addresses`, `host`, `version`, `commit`, `created`, `updated`, `github`, `author`.
With the node's key in `X-Node-Key` also `machine`, `calls`, `calledBy`, `project` and the author's email. They are never written into the
file: a copy grows old.

`npm run passport` prints the whole of it for this element's own agent.
