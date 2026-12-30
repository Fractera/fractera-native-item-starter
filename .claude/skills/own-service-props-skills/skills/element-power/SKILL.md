---
name: element-power
description: >
  Both natures. Explains how this element is turned on or off in its node, and sets the default it arrives with. Load it when the architect asks to stop or start it or why it is off, or when you build something that should arrive off.
---

# The power switch

**Process: both**

Off: the process does not run, the site does not answer, neighbours cannot reach you. Code, data and settings stay. Each node has its own switch.

## Turn on or off

You cannot switch yourself.

1. Say where the switch is: the «Element power» card in your Danger zone in the core, or the core's main agent.
2. If they want it done from the chat, pass it on: `npm run ask-core -- "The person asks to turn this element off. Reason: <their words>"` (or «on»). The main agent asks them for a yes and switches.

## Arrive off

The node reads your default when it installs or creates you. With no default set, you arrive on. If you must arrive off (you run only on a server, an account must be opened first, some systems cannot run you), add to `OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json`:

```json
"power": { "default": "off", "reason": { "en": "Runs on macOS and Linux servers" } }
```

The person sees the reason in the core: one short line, what is missing and where it works. Their own choice beats your default.

## Never

- Stop your own process, or touch pm2, the node's registry or the core's files.
- Say you are on or off without checking the state the core shows.
