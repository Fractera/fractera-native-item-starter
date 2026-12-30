---
name: repeated-work-to-scripts
description: >
  Both natures. Moves work that repeats unchanged from a model to code, so it runs faster, cheaper and the same every time. Load it when the same request returns or your clock wakes you for unchanging steps, before you do it a third time, and when the architect says yes to such a pipeline.
---

# Repeated work moves from a model to code

**Process: both**

## Notice
- A request comes back. The lines «From the node's memory…» show it on earlier days, or the person says «как в прошлый раз», «опять», «каждую неделю».
- Your clock wakes you for the same steps: collect, convert, send, check.
- You run the same chain of commands again.
- You work out an answer that a rule can give: a number from data, a text from a template.

## Weigh
Compare the runs in a month × the cost of one run (tokens, minutes, waiting) with one build session. Offer it if it pays back within a month. If the work is rare or still changes, say nothing.

The model stays only for judgement, a text in the person's voice, input nobody can predict and the study of the results.

## Offer once
First give what was asked. Then tell the architect, once for this work:
- you see that it repeats;
- code needs the model much less, so it is faster and cheaper;
- where the model stays;
- the numbers, and «if you want, we plan it».

A no goes into `own/development/current-step.md`. Do not offer it again.

## Build, after the yes
- Make it a tool (skill `add-a-tool`). The code calls a model only at the points above.
- For work at an hour, the clock should run the code and not wake you (skill `schedule-cron-automations-calendar-reminders-recurring-and-one-time-tasks`).
- Prove it by several runs with no model call where a rule is enough.
- Many elements need it: `npm run need -- "<what>" --use "<what for>"`.
- The repeated work is in the core: `npm run tell-core -- "<what repeats>"`.

## Never
- A pipeline without the architect's yes.
- An offer in the middle of the person's task.
- A «script» that hides a model call.
