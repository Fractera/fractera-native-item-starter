# engines: the services behind the tools

An engine is one outside service with one model, one price and one answer to the question whose key pays. The name of a model stands here and nowhere else: when the model changes, no address and no tool changes.

- `engine.json`: the sheet: `service`, `model`, `price`, `payer`, `env`, `keys` (where a key is got), `changed` (the day the price and the model were checked).
- `call.mjs`: `call({ ask, key, model, signal })` → `{ answer, micros }`, or a refusal of the dictionary.
- `registry.json` is written by `npm run own`.

A new one: `npm run engine:add -- <engine> "<the service>"`.
