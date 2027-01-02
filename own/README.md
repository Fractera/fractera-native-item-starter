# own: what makes this element itself

Everything outside this folder is the same in every native element, to the byte, and is replaced whole by an update. Everything inside is yours and no update touches it.

| Folder | What lies there |
|---|---|
| `INSTRUCTION.md` | this element's part of its agent's instruction |
| `tools/<group>/<tool>/` | what an asker may ask for |
| `engines/<engine>/` | the services behind the tools: the model, the price, whose key pays |
| `guide/` | the pages of this element's own site |
| `skills/` | what its agent can do by a phrase in the chat |
| `development/` | the plan, the steps and the proofs of the work on it |
| `versions/` | what was added, changed and removed, why, the proof and the way back |

Four more places are made only when you need them:

| Place | What it is for |
|---|---|
| `refusals.json` | the refusals that only this element has: `{ "<code>": { "status", "whose", "taken", "means", "todo" } }`, and `hand` or `retryAfter` where they fit |
| `checks.json` | the checks of this element alone, a list such as `["own/mail/store.test.mjs"]`: the prebuild runs them with the common ones |
| `clock.mjs` | work of its own every minute: `export async function tick({ at }) { … }` |
| `addresses/<name>.mjs` | an address `/api/<name>` that others knew before the tools: the old request goes to a tool and the answer leaves in its old form, as `lib/requests/addresses.mjs` shows; the folder has a `README.md` that says whose addresses these are |

After any change of a tool, an engine or a version: `npm run own`. It writes `index.mjs`, the registries and the element's card out of the folders; they are never written by hand.
