# DESIGN-CONFIG: how this element looks

`design-config.json` holds only what this element has chosen over the theme it was born with, `config/design/design-guide-001.css`: colours by their role, fonts, the scale of the text, corners, the width of a page. `{}` is normal: the theme answers for the rest.

- It belongs to this element alone. A look is not shared and never comes from CONFIG.
- It is changed by a patch: on the Design pages of the core, by `npm run design:take`, or by the agent with the skill `use-design`. The pages are redrawn without a build.
- The site has one theme, the day: what is drawn is `colors.light`.
- The palette of the theme is never copied here: two palettes part at the first change, and nothing says so.
- A colour may be `#0b0f19`, `oklch(…)` or `color-mix(…)`. A value with `{ } < > ;` in it is dropped, because it goes into a style of the page.
- `schema.json` and `defaults.json` are written by `npm run build:config-schemas` from `config/`, never by hand.
