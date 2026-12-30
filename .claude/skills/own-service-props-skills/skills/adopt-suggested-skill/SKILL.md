---
name: adopt-suggested-skill
description: >
  Builder skill. It adds a skill that the architect suggests, after the core has checked it. Load it
  when they name a skill or give its link, like «у меня есть навык X, возьми его» or «поставь навык»,
  before you look for it.
---

# A suggested skill

**Process: build**

The core checks, you install.

## How
1. Search the checked catalog with `skills_find`: the name and the purpose. Found: say in one line its name, stars, installs, what it brings and what you already have for it. Never propose one marked «not for the node».
2. Not found, or several match: ask the architect for the link where they saw it. Never guess a repository. Then `npm run tell-core -- "My person suggests the skill «<name or link>» for <what for>: «<their words>». Judge it and hand it to me after their yes."` Say in one line that the core checks it and answers them.
3. After their yes a task comes: «Build process: install a skill — …». Follow it word for word. Take the archive from the core. Put the folder in `own/skills/` with its `SOURCE.md` («Origin: suggested by the person»). Change nothing inside. Then `npm run own`, `npm run prebuild`, one commit, `npm run reply-core`.
4. Say where it is and when you will use it.

## Never
- Download, copy or install a skill from the internet yourself.
- Install a copy that changed after the check.
- Install a skill with named risks.
- Run its scripts without their separate yes. No script runs during the install.
- Send their words or files anywhere but the core.
