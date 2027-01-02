# requests: the road of one request

One road for every native element. A tool and an engine come from `own/`, everything else is here.

| File | What it holds |
|---|---|
| `door.ts` | the address says who asks, the key proves it |
| `requests.mjs` | the road: the envelope, the sheet, the key, the tool, the answer, the line |
| `envelope.mjs` | what a request and an answer look like |
| `schema.mjs` | the check of an input against the sheet of its tool |
| `refusals-common.mjs` | the refusals every native element has |
| `refusals.mjs` | the one dictionary of refusals: the common ones and the element's own, from `own/refusals.json` |
| `addresses.mjs` | an address others knew before the tools, `own/addresses/<name>.mjs`: the old request goes to a tool, the answer leaves in its old form |
| `keys.mjs` | whose key pays |
| `service.mjs` | a call to an outside service, its status in our words |
| `keeper.mjs` | a request as a file: one number is one request, a cut loses nothing |
| `journal.mjs`, `totals.mjs` | a line for each request, sums for each day, the totals |
| `events.mjs` | what an asker is told first |
| `here.ts` | the one keeper of this server |

## A request

```json
{ "input": { "text": "…" }, "order": "<a matter of yours>", "number": "<your own number>", "at": "2026-12-30T14:30:00+10:00", "tz": "Asia/Vladivostok", "wait": 20 }
```

`input` is what the tool needs. `order` is a matter of yours: the totals are gathered by it. `number` is your own number of the request: sent again under it, the work is neither done nor paid a second time. `at` and `tz` are the moment and the zone of your person. `wait` is how many seconds you stay at the door.

## An answer, a refusal, not yet

```json
{ "ok": true, "number": "n-1", "state": "done", "answer": { "file": "answer.pdf" }, "files": [{ "name": "answer.pdf", "type": "application/pdf", "bytes": 1804, "url": "/api/callers/<you>/jobs/n-1/answer.pdf" }], "engine": "<engine>", "model": null, "cost": { "micros": 0, "payer": "nobody" }, "ms": 12, "version": "1.0.0" }
{ "ok": false, "number": "n-2", "refusal": { "code": "no_key", "whose": "asker", "why": "…", "todo": "…", "window": "npm run ask-person -- …" } }
{ "ok": true, "number": "n-3", "state": "working", "look": "/api/callers/<you>/jobs/n-3" }
```

## A tool: `run.mjs`

`run({ input, number, at, tz, kept, engine, keep, file, event, ready, give, signal })` returns the answer, `{ wait: <moment>, answer }` when it waits for the world, or throws. `engine(ask)` calls the first engine of the sheet, `engine(ask, "name")` another one. `keep(x)` writes down what a cut must not lose: write BEFORE an act outside that you are about to do it. `check({ input, at, tz })` may refuse in words before the work; `look({ number, kept, give })` is called when the asker looks at a request that waits.

A tool does not know who asks, unless its sheet says `"needs": ["who"]`: for a tool that keeps something of each asker, a box, a list, a setting. Then `run`, `check` and `look` get `who`, the id behind the key of the door. It is never taken from the request, so nobody reaches the things of another. A sheet with `"kind": "often"` is for thousands of small calls: no number, no file, sums in the journal.

## Where it lies

`<data folder>/requests/`: `now/` what is in work · `ended/<day>/` the words and the files, a day · `lines/<day>.jsonl` who, what, how it ended, seconds, money, ninety days · `sums/<day>.json` by quarters of an hour, for ever · `events/` the boxes of the askers.
