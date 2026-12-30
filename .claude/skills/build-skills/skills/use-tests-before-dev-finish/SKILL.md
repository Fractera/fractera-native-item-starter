---
name: use-tests-before-dev-finish
description: >
  Builder skill. Proves that a change really works before it is called done. Load it before «done», «ready» or «it works» on a step bigger than one change, when a check answers in an unexpected way, or when the person asks «did you test it?». Not for a small task or a worker job.
---

# Prove it before «done»

**Process: build**

## The proof

- Run exactly the checks you named before the work.
- Run all of `npm run prebuild`, not one check.
- See the behaviour: `npm run tool:ask` for a tool, `npm run eyes` for a page. A build log proves nothing.
- For a guard, lock or fallback: break its input, see it refuse, restore it, see it pass. Then `git status` is clean. A check that stays green is blind.

## Traps

- `localhost` passes locks as the architect. Test a lock also as a stranger: `curl` a door at the public address without a session, expect 401 or 403. A locked page answers 200 to everyone, so check it in a private browser window. No public address: say it is not checked.
- After `npm run pages:refresh` the first visit may show the old page. Ask twice.
- On an own domain, public pages come from the Cloudflare copy until «Deploy» or «Update copies». `curl` then proves the copy, not your change (skill `deploy-element`).
- A code change is seen only in a new build. The live site runs the old code until a deploy.
- `… | tail` gives the exit code of `tail`. Run `; echo $?` right after the command itself.
- The core listens on `localhost` (IPv6 on Windows). A preview answers only on `127.0.0.1`.

## What you cannot check

For a microphone, a person's click or an arriving email, say «not checked: …, check it this way: …». An easier check does not replace it.
