---
name: write-a-version
description: >
  Builder skill. Says in words what a version added, changed and removed. Load it when `npm run own` names something no version speaks of, before a deploy of changed work, and when somebody asks what is different since a version.
---

# A version says what was added, changed and removed

**Process: build**

The architect, 2 January 2027, asked that the site show every version with what was added to it, changed in it and taken out of it, and that nothing goes out without these words. People and apps read them: the page `/under-the-hood/versions` and the list an app asks for.

## When

One version for one finished piece of work, not for every commit. While its page is not committed it is a draft: go on working and run the same command again. Once it is committed, the next change belongs to the next number.

## How

1. `npm run own:version -- <number> "<what is new, in a few words>"`. The command compares the element with the version before and writes the names itself, each in its list.
2. After every name write in words what became of it.
3. `What`, `Why`, `Proof`, `The way back`: one to three sentences each.
4. `npm run own`. It is red while a name has no words, a changed thing is not named, or a tool or a service changed and its page did not. It says what to do next. When the page is still true, end the line of the tool with “The page stands: <why>”.

The number: 1.2.3 becomes 1.2.4 when something changed, 1.3.0 when something came or went, 2.0.0 when an app has to change because of it.

## What is compared

Tools, services, skills, commands, pages, addresses, refusals and the work of every minute. Not compared: your instruction, the documents of the work, pictures. If such a change matters to a reader, add a line without a name.

## So and not so

The version 1.3.0 of an element that counts words, as its page has it:

```
## Added

- tool texts/count-letters: counts the letters of a text, with and without spaces.
- skill count-letters: the same by a phrase in the chat.

## Changed

- tool texts/count-words: a word with a hyphen counts as one, before it counted as two.
- page /how-it-works: shows the new tool with a real answer.

## Removed

- tool texts/count-lines: nobody had asked it for a month. Count the line breaks in your app instead.
```

| Not so | So |
|---|---|
| tool texts/count-words: improved | a word with a hyphen counts as one, before it counted as two |
| page /set-up: updated texts | says where the key is entered and who can see it |
| tool texts/count-lines: removed | nobody had asked it for a month. Count the line breaks in your app instead |
| several fixes | a line for each thing |

- **Added** says what can be done now. **Changed** says how it is now and how it was. **Removed** says why, and what to use instead.
- The words are for somebody who has never seen the code: the list of words is in the skill `voice-of-the-guide`.
- Never write the lists of an old version again. A mistake in it is told by the next one.
