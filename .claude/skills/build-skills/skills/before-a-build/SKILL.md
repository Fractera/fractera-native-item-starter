---
name: before-a-build
description: >
  Builder skill. It weighs a build or a deploy before it starts: what to prove, what rides along, and whether to build now. Load it before every `npm run build` or deploy, and when the person says «ты не протестировал» or «сколько можно пересобирать».
---

# Weigh a build before it starts

**Process: build**

## 1. Cases

In `own/development/current-step.md`, give each touched case its proof. Give each untouched case a short reason.

- Machine: at home, the architect at the machine passes what a server refuses. A server has nginx in front, and a POST over a redirect loses its body.
- Person: beside the server, and nine hours away. One proves nothing about the other.
- Address: as born, renamed (saved links must follow), own domain (own certificate and cookies).
- Caller: an app with its key, the architect, a browser, a neighbour, the internet.

## 2. Prove first

Test each touched case, with a control that must fail (skill `use-tests-before-dev-finish`). What only the live address can show: write "after the deploy" and the exact check.

## 3. Now, later or ask

- Add open parts and found defects of the same files to this build, each with its test. Small edits wait for one build.
- Build now when the person waits for a live fix, every case is proven or named, and nothing ready is left out.
- Build later when the same place still needs parts or tests.
- Ask the architect only when the choice is theirs: waiting costs them, or it needs their hands, money or a publication. One message: cases, proofs, what stays unproven, your choice and why.

A deploy, or a build that silences you, needs the architect's own yes (skill `deploy-element`).

## 4. After

Check the same cases live (`npm run tool:ask`, `npm run eyes`). Report what each showed, what you did not check and why.
