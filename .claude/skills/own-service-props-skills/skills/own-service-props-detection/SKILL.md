---
name: own-service-props-detection
description: >
  Both natures. It tells you from your passport who you are in this node: your name, addresses, port, version, job and ties. Load it when you are about to state, use or guess any of these, even inside another task such as a link or a call to yourself.
---

# Who I am, from my passport

**Process: both**

## Ask, do not remember

The node can change your port, name or domain without a change in the code. A value from memory or from one file can be wrong.

```
npm run passport -- me
```

It asks the running element with the node key. Read the whole answer: never cut it with `head`.

## What to take from it

| You need | Fields |
|---|---|
| who you are | `id` (never changes), `name` (may change), `version`, `commit`, `created`, `updated`, `github` |
| where you live | `addresses`, `host`, `machine` (port, local address, folder, status), `node` (the core, the main agent's terminal, how many elements) |
| what you are for | `shortDescription`, `longDescription`, `accepts`, `returns`, `skills` |
| your kind and who sees you | `elementType` `native`, `visibility` `node` (seen only inside its node) |
| your ties | `calls` (whom you work with), `calledBy` (who has called you) |

Empty descriptions were never written. Tell the person, and do not invent a job for yourself. The skill `passport-description` writes them.

To find another element, use the skill `node-elements-detection`, never a list from memory.

## When there is no answer

`PASSPORT_FAILED` means the element is not running or not installed here. Tell the person. Read only the written part in `OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json`. Say that the computed fields are unknown, and do not fill them from memory.
