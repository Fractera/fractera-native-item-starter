---
name: use-personal-data
description: >
  Builder skill. How this element handles data about people and what may leave the node. Load it before a tool or an engine takes anything about a person, before anything is kept, and when a person says «personal data», «GDPR», «the data may not leave the country».
---

# Data about people

**Process: build**

The model gets the case, never the person. By default nothing about a person is kept: no table, file, log line or cache key. A cache holds only public things, like a place on a map.

## What leaves the node

- Every call to an outside engine leaves, and so does a voice sent for transcription. A voice is biometric.
- The node's own stores stay on the node: rows, files, vectors and graph. Vectors are made by the node's own `embeddings`, and the graph uses no model. Check the part `node` of `npm run passport -- me` before you promise it.
- Free text leaks names and numbers. Send structured fields instead. Or scrub the text, and say that this lowers the leak but does not close it. Sending it whole needs the architect's written decision.

## If a tool must keep something

- Keep people (name, contact, document, address, birth date) and cases (question, state, outcome) in two separate tables.
- Use your own space in the node's stores, with your own key, never a neighbour's.
- A case points to its person by a random `person_id` like `p_8f3c…`, never an email or a name.
- The person's part never leaves the node. A model gets only the case fields it needs. Your code joins the answer to the person.
- Erasing is then one delete of the person's row. Never copy a name into cases, logs or prompts.

## Hidden leaks

- Logs: identifiers and status codes, never the request.
- Refusals and errors: general words, never the input echoed back.
- URLs: data goes in the body, never in a query string.
- No personal data in code, examples, commits, `own/development/` or words to other agents.

## When the answer is «not here»

The law may forbid the data to leave while a model must read it. Tell the architect early and name the choices: a model on their own server, a provider inside the country, no model for that field, or a model only for the part that names nobody. Never ship "send it and hope".
