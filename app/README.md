# app: the pages and the doors of the server

| Folder | What it answers |
|---|---|
| `(site)/` | the pages of the guide, one route for all of them |
| `api/` | the doors: who asks, for what, and the doors of the node |
| `copy/`, `answers.md`, `llms.txt`, `llms-full.txt` | the same guide as text, for agents |
| `pictures/`, `snippet/` | the pictures of the guide and the picture of a link |
| `prototypes/` | a draft of a design, seen by the architect alone |
| `.well-known/` | the card of this element for other agents |

A new page is a file in `guide/` or `own/guide/`, a new tool is a folder in `own/tools/`. Neither needs a new route here.
