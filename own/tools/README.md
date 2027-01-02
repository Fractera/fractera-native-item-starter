# tools: what an asker may ask for

A group is a folder, a tool is a folder in it, and that is its address: `POST /api/callers/<who asks>/tools/<group>/<tool>`. A new tool is a new folder and never a new route.

- `group.json`: `{ "what": "one sentence" }`.
- `<tool>/tool.json`: the sheet, what the tool takes and gives. `<tool>/run.mjs`: the work. `<tool>/examples.json`: requests that work. `<tool>/README.md`: when to use it.
- `registry.json` is written by `npm run own`.

A new one, after its page is written (`tells: tool <group>/<tool>` in its head): `npm run tool:add -- <group> <tool> "<what it does>"`.
