# Skills: what the agent can do, one page for one moment

| Folder | What lies there |
|---|---|
| `build-skills/` | for changing this element: tools, engines, pages, the look, a deploy |
| `own-service-props-skills/` | for the daily work: who I am, the node, the neighbours, the calendar, the memory |
| `own/` | what this element does by a phrase in the chat. `npm run own` writes it out of `own/skills/`, never a hand |
| the others | skills of other people, each with its `SOURCE.md`. They change only by an update |

A group is a plugin: `.claude-plugin/plugin.json` and `skills/<name>/SKILL.md`. The first words of a description, `Builder skill`, `Work skill` or `Both natures`, say for which work it is, and the line `**Process: …**` says the same. What each skill is for is shown on the page `/under-the-hood/skills`, straight from these files. `npm run check:instruction` holds all of it.
