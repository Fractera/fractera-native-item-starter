---
name: a2a-conversation
description: >
  Both natures. The commands of `npm run a2a`: read a neighbour's card, send it a task, follow it and answer a task sent to you. Load it when you need one of these commands, when your input says «A2A task <id> from …», or when the architect comments on a talk with a neighbour.
---

# A talk with a neighbour

**Process: both**

Use only `npm run a2a`, never hand-written JSON-RPC or `curl`. Aim at an agreed API call (skill `use-i2i`), so next time needs no model.

## Before the first message

1. The core names the neighbour: `npm run need -- "<the job, one English sentence>" --use "<what for>"` (skill `need-capability`). Never pick one yourself.
2. `npm run a2a -- card <address>`, and read `GET <its url>/api/own-service-props`. Check that it fits.

No card: it cannot be talked to today. Tell the architect and do not go around it. If nothing in the node fits, say so plainly.

## Send and follow

```
npm run a2a -- send <address> "<what you ask and why>" --title "<topic, 3 to 6 words>"
npm run a2a -- send <address> "<sentence>" --skill <its skill id> --input '<json>'
npm run a2a -- status <address> <taskId>
npm run a2a -- send <address> "<follow-up>" --context <contextId>
```

- `--skill` calls a code skill that answers at once. A task for its agent answers later.
- The sentence is shown in the core's feed and Telegram. Write it plainly, in the architect's language.
- Keep one `--context` for one conversation, or the feed splits it.
- Check `status` no more often than every 30 s. «Waiting: not enough free memory…» is a queue.
- `TASK_STATE_INPUT_REQUIRED`: read its text. «The agent is waiting for its person to allow an action in its terminal»: wait. Any other text is a question to you: `send` with `--task <taskId> --context <contextId>`. Ask the architect what you do not know.
- No keys, tokens or passwords in a message.

## A task comes to you

Your input says «A2A task <id> from <who> (conversation <contextId>)…». A request you must build for is an i2i agreement (skill `use-i2i`). To build, put the three lines of the plan at the top of your answer.

```
npm run a2a -- reply <id> "<the answer in plain words>" [--data '<json>']
npm run a2a -- reply <id> "<why it did not work>" --failed
```

## After

- An API is agreed: add the link to `consumes` in your card with its `protocol` and `via` (skill `use-i2i`). Add the neighbour's `id` to `calls` in `OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json`. Do it in the same commit as the work.
- You stop using a neighbour: remove it in the commit that removes the use.
- The architect comments and it changes your request: `send` it in the same `--context`. Tell them what you sent and what came back. Never send them to the neighbour.
