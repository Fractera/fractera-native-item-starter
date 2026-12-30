---
name: draw-a-cover
description: >
  Work skill. Draws a cover with a title and a line under it. Load it when the architect asks for a cover, a title picture or
  a picture for a post in the chat.
---

# Draw a cover

**Process: working**

## When

«Draw me a cover», «make a title picture for the post about the ice». An app that needs a cover asks the tool by itself and never comes here.

## What can be done

A cover in three shapes: `wide` for a page, `square` for a feed, `tall` for a phone. It carries a title and, when it is given, a line under it. No shape was named: `square` for a post, `wide` for a page.

## What cannot be done yet

A photograph, a face, a drawing of a thing. The sample draws letters on a background and nothing else: say it before the work, not after it.

## The command

```
npm run tool:ask -- pictures/cover '{"input":{"title":"Fishing at dawn","shape":"square"}}'
```

What else it takes stands in `own/tools/pictures/cover/tool.json`.

## What to say

Send the file whose path the command printed, with one sentence: the title and the shape. A refusal: its “why” and what to do, in plain words.
