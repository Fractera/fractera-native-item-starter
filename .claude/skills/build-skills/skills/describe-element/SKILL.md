---
name: describe-element
description: >
  Builder skill. Writes the A2A card of this element so that neighbours find it and call it rightly. Load it in the first session, on «Describe this WEB4 element…», and after a change of what the element can do: a new tool, road, need or process.
---

# Describe this element

**Process: build**

The card's body is `OWN-SERVICE-PROPS/A2A-CARD.json`. Its name, description and version come from the passport, `OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json`. Do not write them into the card.

## Read the code first

- Roads: `app/api/**/route.ts` (method, and the key the handler checks). Tools: `own/tools/registry.json`.
- A2A: `app/api/a2a/route.ts`, and `A2A_SKILLS` in `lib/a2a/endpoint.ts`.
- Needs: the `*_URL` variables in `.env.local` and the code that reads them.
- Own process: `instrumentation.ts`.

## Write

- Passport texts: skill `passport-description`. Say only what the code does today. A planned job is one sentence of `longDescription`, said as planned.
- One entry in `skills` per capability: `id` (kebab-case), `name`, `description`, `tags`, `examples` (how people ask), `inputModes`, `outputModes` (media types).
- In `params` of the extension `https://fractera.ai/a2a/ext/node/v1`: `visibility` (`node` for a service element), `doors` (each with `skill`, `protocol`, `method`, `path`, `key`, sample `input` and `output`, `errors`, `callers`), `consumes` (`skill`, `from`, `why`), `process`, `catalog` (`null` if none), `private` (roads not offered to neighbours), `a2aEndpoint`, `a2aSkills`.
- Take a sample answer from a real answer.
- A capability served by plain HTTP stays in `skills`, or neighbours cannot find it by those words. Give it the tag `http-door` and end its description with «Not over A2A: an HTTP door — <METHOD path> (extension https://fractera.ai/a2a/ext/node/v1, «doors»)». A skill in `a2aSkills` never has this tag.
- The passport has no `summary` and no `provides`. Remove them if you find them.
- Do not write `supportedInterfaces`, `documentationUrl`, `iconUrl` or `telegram.connected`. The served card adds them.

## Check the served card

A change of the card file or the passport file is live at once. A change of code needs a build.

`curl -s http://127.0.0.1:<port>/.well-known/agent-card.json`

Check the served card, not only the file. Every field is there. `telegram.connected` is true when there is a bot token and at least one allowed person, and false when not.

## Publish

This belongs to the texts pass, where `humanizer` lives. In another pass: write `own/development/current-step.md`, then `npm run pass -- texts "<the task>"`.

1. Run the passport texts through `humanizer`.
2. `npm run check:passport` and `npm run check:a2a-card`. Fix all that is red.
3. Show the texts to the person and wait for their yes.
4. Commit the passport and the card.
5. `npm run describe:publish`. It must print `DESCRIBE_OK`. `DESCRIBE_FAILED` names what the core refused, for example a description still from the template. Fix it and run again.

## Never

- Announce a road or a skill that the code does not have.
- Leave a road both unannounced and not named in `private`.
- Put secrets, machine addresses or other people's data into the card.
- Give `visibility: network` to a service element.
