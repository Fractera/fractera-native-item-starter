---
name: use-highlight
description: >
  Builder skill. Gives the address of a place on a page, so the person can point at it and you can show it back with a `#block=` link. Load it when you draw a new part of a page, when the person pastes `Page: … File: … Block: …`, asks «where is this» or «show me what you changed», or before you end an answer about a page.
---

# Addresses of places on a page

**Process: build**

## The person points at a place

On the tab «Live site» of this element in the core, the person turns on «Highlight», points at a place and copies:

```
Page: <the page>
File: <the file>
Block: <its name> (<its kind>)
Link: <the page>#block=<its name>
```

Open that file and find that place. Change it and nothing else. If the file lies outside `own/`, do not change it: use `npm run tell-core`.

To find a place by its name: `git grep 'data-block="k3f9a"'`.

## You show a place

End your answer with one link for each changed place: `/<path>#block=<its name>`. The link for the field has no host and no port, for the port of the node changes. Add:

"Open the tab «Live site» («Живой сайт») of this element in the core, paste the link into its field and press «Find» («Найти»). The page scrolls there and frames the place for 3 seconds. «Open in a new tab» shows the page without the frame: the site does not read `#block=` by itself."

## Names of places

- Every part of a screen you draw has a name. For a new one run `npm run widgets:ids`, then read the `data-block` of its outer part in the file.
- Give the link. Never tell the person to find the place by its title.
- Never invent, change or reuse a name. The person may have copied it.
- Repeated items drawn by one line of code share one name.
- `npm run check:widget-ids` must be green.
