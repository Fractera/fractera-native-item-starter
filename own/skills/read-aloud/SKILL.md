---
name: read-aloud
description: >
  Work skill. Turns a text into a sound file, part by part. Load it when the architect asks in the chat to read something aloud
  or to voice a text.
---

# Read aloud

**Process: working**

## When

«Read this aloud», «voice this text for the film».

## What can be done

A text of any length up to the limit on the sheet. A long one is read in parts, and a part that is ready is not read again after a power cut.

## What cannot be done yet

A real voice: the sample gives a tone instead of speech. The key for it is a word, and the word decides what happens: `wrong`, `empty`, `silent`, `refuses` and `breaks` show the refusals, any other word works.

## The command

```
npm run tool:ask -- sound/voice-over '{"input":{"text":"The ice held all morning."}}'
```

The command waits until the work ends and prints every finished part. A minute without a new line is lawful.

## What to say

Before a long text: how many parts it will have and that you will write when it is ready. After it: the file. The refusal `no_key`: the window it names is opened for the one who pays, and the same request is sent again.
