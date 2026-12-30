---
name: node-elements-detection
description: >
  Both natures. Reaches another element of this node only through the core's main agent, which names the neighbour, never by listing the node or picking one yourself. Load it when a task needs something outside this element, such as sign-in, data, settings or a neighbour's ability, and before you build another element's job into this one.
---

# A neighbour is found by need

**Process: both**

Hold no list of the node. `npm run passport -- me`, part `node`, says where you live. The doors to auth, data, config, design and the core are agreed in advance. They are in the passport's `links` and in skill `use-i2i`: use them in code, without a search and without asking their agents.

## The order

1. Ask the core's main agent for the neighbour, in one English sentence (skill `need-capability`). The answer comes later, in your own input:
   ```
   npm run need -- "<what you need>" --use "<what you will do with it>"
   ```
2. Read the card of the neighbour it names, whole (skill `a2a-conversation`):
   ```
   npm run a2a -- card <address>
   ```
3. If the neighbour has a door for this, call it from your code, with no model.
4. If it has no door, agree an API with its agent once. The other side builds it, then you use it.
5. Record the link in your card: its protocol and API in `consumes`, the neighbour's id in `calls` (skill `use-i2i`).

## Reading the answer

- `role` is what the node made the element for. `description` and `skills` are what its card says is built today.
- A new element may still carry the template's card. Do not rule it out by the card: go by its `role` and ask its agent.
- An element that is not in the registry has no A2A card yet, so you cannot talk to it today. Tell the person. Do not go around it.

## Never

- Never read or write a neighbour's files or database. Its code changes, and your link breaks without a sign.
- Never read the core's files to get around its answer.
- `need` or `card` fails while the core restarts: ask again in a minute. It does not mean the node is empty.
