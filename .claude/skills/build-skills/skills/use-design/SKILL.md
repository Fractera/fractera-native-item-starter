---
name: use-design
description: >
  Builder skill. Changes the look of this element's site: colours of both themes, fonts, type scale, corners, spacing, width and the design brief. Load it when the architect says «make it darker», «bigger text», «our brand colours» or «rounder corners», wants the look of a sibling, and before you write a colour, font or radius into code.
---

# The look of the site

**Process: build**

## Tokens

All pages are drawn from the same tokens: colours such as `--primary` and `--accent`, `--radius`, the font roles, the type scale. `lib/design-css.ts` makes them from `DESIGN-CONFIG`.

- In code a colour, font or radius is only a token: `bg-primary`, `text-muted-foreground`, `rounded-[var(--radius)]`. Never a value.
- Never edit `DESIGN-CONFIG` by hand.
- `DESIGN-CONFIG/design-config.json` holds only what was decided. The rest comes from `config/design-config.defaults.ts`.
- The look is this element's own. Nothing you do here changes another element.

## The brief

It says who the site is for, its character in up to five words, references, what to avoid and the design skill (`frontend-design` by default). It lies in `OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json`, under `design`. Read it before any design work. `npm run describe:publish` carries it to the core.

## A new look or a changed one

1. This is work of the design pass. If your session is of another kind, write `own/development/current-step.md`, then `npm run pass -- design "<the request>"`.
2. Try the look with `npm run prototype`. It gives an address for the architect alone.
3. Send the full address. The architect chooses.
4. After their yes, `npm run design:pin` with the name of the prototype.
5. Check with `npm run check:contrast` and `npm run eyes`.

## The look of a sibling

The architect asks the core's main agent. Your intake then gets `own/development/pre-steps/<date>.md` and `<date>.look-from-<id>.json`.

1. `npm run design:take -- own/development/pre-steps/<date>.look-from-<id>.json`. It takes the sibling's brief, and its token branches replace yours. The rest stays.
2. `npm run check:config-schemas`, then `npm run eyes`.
3. Commit. The architect approves.

It is a copy: later changes of the sibling change nothing here. Never read the sibling's folder and never ask its agent.

## What needs a build

- A new value of a token or a new brief: no build. Commit it with your next commit. If a page still looks old, `npm run pages:refresh`.
- A look the tokens cannot express, such as a gradient or a second accent: this is code. Add the token to `config/design-config.schema.ts`, give it a default, add it to `lib/design-css.ts`, then use it.
- A font family that is not in `lib/design/local-fonts.json` has no file. Adding it is code.
