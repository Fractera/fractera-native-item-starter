---
name: answer-the-leader
description: >
  Work skill. Tells the core's main agent in three lines where the development of this element stands. Load it when that agent
  asks «where does development stand?» or «what step are you on?», or a wake names answer-the-leader.
---

# Answer the leader

**Process: working**

1. `npm run development`: the passport's record of the work.
2. Read only the head of `own/development/current-step.md`.
3. If they differ, or the record is older than the last line of the file, the file is right. Fix the passport with `npm run development -- …` (skill `use-development-docs`).
4. `npm run reply-core -- "<step and state; last commit; next action>"`, at most three lines. Then report the work done. The core reads the answer after that.

Read no code. Build, test and plan nothing. If a turn was cut off, say what is half done. The leader decides when you go on.
