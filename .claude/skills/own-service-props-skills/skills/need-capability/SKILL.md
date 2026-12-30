---
name: need-capability
description: >
  Both natures. Asks the node, through the core, for a capability this element does not have. Load it before a first contact with a neighbour, before building a neighbour's job here, and before you give up.
---

# Ask the node for a capability

**Process: both**

1. First check whether you can do it yourself: `npm run passport -- me`.
2. Not your job: never pick a neighbour yourself. Ask: `npm run need -- "<what you need, one English sentence>" --use "<what you will do with it>"`.
   `===NEED_OK=== need-…` means the need is recorded and the core's main agent is woken.
3. Go on with what you can do without it. Do not build the neighbour's job here. Do not guess the answer.
4. The answer comes as «Answer from the core to «<need>»: …»:
   - Found or ready: use it (skill `use-i2i`).
   - Not built yet: the architect is asked. Say it in one line and finish. When it is built, the core wakes you with «ready».

`npm run need -- status` shows your open needs and their stages.
