---
name: who-asked
description: >
  Work skill. Tells who used this element, how it ended and what it cost, for any days. Load it when somebody asks who asked,
  how many requests there were, what was refused, how much was spent and who paid.
---

# Who asked, how it ended, what it cost

**Process: working**

The journal has one line for every request. The architect sees the same numbers in the Pult, in the card of this element.

## The command

```
npm run callers                                                    the last 24 hours, every app
npm run callers -- <app> --from 2026-12-01 --tz Europe/Madrid      one app, from that day up to now
npm run callers -- --from <day> --to <day> --tz <zone>             some days, the last one included
```

«Today», «this week», «in December» are the days of the one who asks: take their time zone. It is not known: ask in which city they are. A day without `--tz` is refused, and rightly.

## What to say

- The answer first: how many requests, how many refused, how much money, whose. Then one line for each app that matters. The table goes only to whoever asked for it.
- “Waits for somebody right now” comes before everything else: an app stands still. The care of the app: its agent has to give a key or add money. The care of the architect: one question to them. The care of this element: mend it now.
- A sum “without a price” is said as it is: the service did not name a price, so the real sum is larger.

## What the journal does not know

The words of a request, its pictures, the person behind it. They were gone with the answer. Whoever wants to see them asks the app.
