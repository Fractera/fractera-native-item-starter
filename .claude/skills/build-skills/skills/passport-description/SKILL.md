---
name: passport-description
description: >
  Builder skill. Writes the texts of this element's passport, so that others find it by meaning. Load it on «Generate description» or «Describe with AI» in the core, or when the architect asks to describe this element or prepare it for search or a marketplace.
---

# Passport description

**Process: build**

## When and where
This is work of the texts pass. In another pass, write `own/development/current-step.md`, then `npm run pass -- texts "<the request>"`.

The texts live in `OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json`. They are public: no personal data. Never touch `id`, `visibility`, `calls`: the architect decides them.

## What to write
Read `own/INSTRUCTION.md` and the sheets and READMEs in `own/tools/`. Claim only what works today. Describe only this element's job. Leave out what every native element has (keys, journal, refusals, guide, the power to build itself).

| Field | Limit | What it says |
|---|---|---|
| `name` | short | the name as a person says it |
| `shortDescription` | 500 characters | the task and for whom, 1-2 sentences |
| `longDescription` | 10000 characters | what it does, how to work with it, what it does not do |
| `accepts` | a few sentences | an example of what a caller sends |
| `returns` | a few sentences | an example of what comes back |

Name the problem in the searcher's words, then the solution. Add common synonyms. No slogans. No inner words like «element» or «node», unless the reader needs them.

## The order
1. Write the texts and run them through the skill `humanizer`.
2. `npm run check:passport`. Fix everything red.
3. Show the texts and ask «save?».
4. On no: change them as told, or `git checkout -- OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json`.
5. On yes: commit with a message that names the passport.
6. `npm run describe:publish`. It must print `DESCRIBE_OK`. On `DESCRIBE_FAILED`, fix what it names and run it again.

The commit alone is not enough. Until the publish passes, the core does not have the new texts.
