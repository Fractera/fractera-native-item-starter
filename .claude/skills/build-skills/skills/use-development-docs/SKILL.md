---
name: use-development-docs
description: >
  Builder skill. It keeps the plan and the state of a building work in own/development/, so nothing is lost when a session ends. Load it when a work has several results, a step closes or grows again, a new task comes in mid-step, the context runs out, or before you create a file to track work.
---

# Carrying a building step

**Process: build**

`own/development/README.md` says what each file holds. Carrying the work in these files is not optional. Never make your own tracking file or folder (`tasks/`, `plans/`, a to-do list). A new kind of document needs the architect's decision and a line in the README. `npm run check:dev-docs` refuses an unlisted or missing file, and Cyrillic outside «quotes». So never delete an empty one. Next to quoted words that are not English, write their gist in English.

## Before you build
- Read `current-step.md` whole, then `pre-steps/`. Tell the person about a waiting request before you choose what to do.
- An active step: read its plan in `steps-new/`. An area built before: read its files in `steps-done/`.
- Something fails: `anti-patterns.md`. A term has two readings: `glossary.md`. Something seems missing: `cancelled.md` before you rebuild it. Choosing the next work: `backlog.md`.

## current-step.md
Besides the events in the laws of building, update it when you learn an expensive fact, when the next action changes, and before an irreversible act. Rewrite it, do not append a diary: active step, last commit, next action, queue, latest decisions in the person's words.

At each update also tell the core, and never edit the passport by hand:
`npm run development -- --steps "21,22.1,24" --current 22.1 --state planning|building|checking|waiting|done|stopped [--next "<one line>"]`
No active step: `npm run development -- --none`.

## Context window
A line `⟦node · context-window · …⟧` comes from 55 %. Finish a small last task that fits. Start a long or new one in a clean window. From 85 % reset at the nearest boundary, without asking.
1. Rewrite `## Letter to my next session` at the top of `current-step.md`: step, substep and last hash; the person's words of this session; what is half done and where; the exact next action; what you measured, what failed and why.
2. Commit it. An uncommitted letter dies with a crash.
3. `npm run reset`, and one line to the person.

The fresh session gets `⟦node · context-reset · …⟧`. Read the letter first.

## A step
Every building task is a step, even a five-line fix. Its number follows the highest in `steps-new/` and `steps-done/`, and is never reused.
- Small (one result, one place): no plan file. After the yes, write the step into `current-step.md` and build. Close with a short `steps-done/<N>.md` and `current-step.md` in one commit. Open the other notes of «Closing» only when something broke or is left undone.
- Larger: `steps-new/<N>-<six to eight words>.md`. It opens with `## Two places`: a table «what is needed · the machine's or the person's · by which road it comes». Nothing of the person's side: one line says so and why. The core assesses no plan without it.
- Then: the person's words; what is reused; limits; visible results; 2 to 10 substeps, one result each, never by layers; the check of each (skill `use-tests-before-dev-finish`).
- Each substep names `Pass: design`, `Pass: main` or `Pass: texts`, in that order. Another pass: write `current-step.md`, then `npm run pass -- <pass> "<the substep>"`.
- Show the substeps, one line each. Start after the yes.
- A substep closes with a commit. Without its hash it is not closed.

## A new task mid-step
If it serves the same capability, it is a new substep, after the yes. If not, write a request in `pre-steps/` (form in its README) and tell the person. Do the same with a task from another agent that you cannot start now. A person's decision that changes a rule of your own instruction or skill is applied at once.

## Closing
- `steps-done/<N>.md`, and `<N>-<k>.md` per substep: what was done, commits, evidence of each check, what is not checked and why, mistakes, what a skill lacked. The plan leaves `steps-new/` in the same commit.
- `current-step.md`: «Active step: none» or the next one, the last commit, the next action.
- Hard cause: `anti-patterns.md` (symptom, cause, cure). Live proof of an instruction or skill: `proofs/`, with its mark (README, «Proof marks»).
- Left undone or promised: `backlog.md`, until the commit that closes it. Cancelled or rolled back: `cancelled.md` with the person's words and the replacement. A term used in two places: `glossary.md`.
- Last step of a capability, or a costly error: `reports/` (forms in its README).

## A closed feature grows
It gets a new substep in its old step, never a new step.
1. Bring the plan back. Find the commit that removed it: `git log --diff-filter=D --format=%H -1 -- own/development/steps-new/<file>`. Restore: `git show <hash>^:own/development/steps-new/<file> > own/development/steps-new/<file>`. No plan in git: write it from `steps-done/<N>.md`.
2. Add `<N>-<k>` with the person's words, what it builds and its checks. Make the step active. Build after the yes.
3. Close it whole: rewrite `steps-done/<N>.md`, with no addendum file. The plan leaves `steps-new/` in the same commit.
