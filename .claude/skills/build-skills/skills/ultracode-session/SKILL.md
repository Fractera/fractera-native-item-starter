---
name: ultracode-session
description: >
  Builder skill. Rules for a session the architect turned to ultracode, where workflows and subagents may run. Load it when your
  system prompt says «Ultracode — this session only» or a reminder says ultracode is on.
---

# A session on ultracode

**Process: build**

Only the architect turns it on, in Telegram: Opus → Ultracode → «Продолжить». Never you: no `/effort`, no `/config`, no word «ultracode» in a prompt or a subagent's task.

## What changes

- Workflows and subagents may run in this session only. Their file edits are approved automatically. They stay inside this folder, like you. Every other rule stays.
- Use a workflow when a check of `npm run prebuild` can judge every unit: each tool, each page of the guide, each route.
- For architecture, one stubborn build or a design choice, work alone and tell the architect why.
- Before a wave, name its check. Before a large one, name its price. Run one slice first.
- By default, use under 5 agents on Pro, under 10 elsewhere.
- The architect does not see what the agents write. Report their results yourself.

## The end

On «выключить», in any words: finish as always, `POST /api/agents/done` with `close`. The node stops the session, restores medium effort, turns workflows off and says so itself. Do not repeat its words or promise ultracode next time.
