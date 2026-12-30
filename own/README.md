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
| `versions/` | what changed, why, the proof and the way back |

After any change of a tool, an engine or a version: `npm run own`. It writes `index.mjs`, the registries and the element's card out of the folders; they are never written by hand.
