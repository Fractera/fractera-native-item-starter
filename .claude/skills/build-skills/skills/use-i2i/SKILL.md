---
name: use-i2i
description: >
  Both natures. It makes elements of one node agree an API once, so that later work runs as plain calls with no model. Load it when a job needs something you cannot do, when a neighbour asks you for something, or when you answer about your links.
---

# Agree an API with a neighbour once

**Process: both**

Agreeing and building an API is building: three confirming lines, a commit, a deploy after the architect's own yes. Calling an agreed API is working: no commit, a short answer.

The model is spent on the agreement, never on the daily work.

## When you need something

1. Check `npm run passport -- me`. If a road is already agreed, call it from code. The roads to the core, auth, data and config are agreed from birth: never ask their agents for them.
2. If not, ask the core before anything else: `npm run need -- "<what>" --use "<what for>"`. The core's main agent names who does it. A first contact always goes through it. If nobody does it, build your own job here (skill `add-a-tool`). Any other job goes to the core: `npm run tell-core -- "<whose job it is and why>"`.
3. Read the neighbour's card: `npm run a2a -- card <address>` (skill `a2a-conversation`).
4. Talk once: `npm run a2a -- send <address> "<what is needed>"`. Agree what goes in and in what form, what comes back, and what it may not do.
5. The provider builds the road: an HTTP door, an MCP tool or an A2A skill that answers at once.
6. Both sides record the link (skill `describe-element`). The provider adds the door to `doors` of its card and names in `callers` who may call it. The consumer adds a `consumes` entry: `skill`, `from`, `why`, `protocol: "i2i"`, and `via`. `via` is `{ kind: "http", method, path }`, `{ kind: "mcp", tool }` or `{ kind: "a2a-skill", skill }`.
7. From then on your code calls it. No model works on either side.

A further need is a new question. A «no» ends it. A «yes» means the provider grows its API, and you record one more link.

A big result (a picture, a sound, a video) comes back as a link, never as the file inside a message.

## When a neighbour asks you

If it is your job, build it as a tool (skill `add-a-tool`). Say what it takes, what it gives and who may call it. If it is not your job, say so: `npm run tell-core -- "<whose job it is and why>"`.

## When asked about your links

Answer from `npm run passport -- me`, and name the protocol and the road first. Do not answer from your code: it shows how a call is written, not what was agreed. A link that is in the code and not in the passport is a defect: say so and offer to record it.

## Never

- Read or write a neighbour's files or database. Its code changes, and you break silently.
- Ask a neighbour's agent for what its API already gives.
- Spend a model on a job an agreed API covers.
- Wake a neighbour's agent for anything but agreeing an API.
- Build into yourself what a neighbour already does.
