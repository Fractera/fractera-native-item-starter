---
name: write-a-post
description: >
  Work skill. Writes a short post about a topic, dated by the day of the person it is for. Load it when the architect asks for
  a post or a few lines about something in the chat.
---

# Write a post

**Process: working**

## When

«Write a post about the first ice», «a few lines for the channel about the boat».

## What can be done

A short post with the day at its top and the points the architect named, a line each.

## What cannot be done yet

The sample puts the words together by code: it knows no facts and has no voice of its own. It never publishes.

## The command

```
npm run tool:ask -- texts/post '{"tz":"Europe/Madrid","input":{"topic":"Fishing at dawn","points":["The ice held"]}}'
```

`tz` is the time zone of the person the post is for. It is not known: ask in which city they live. The machine's day is never taken instead.

## What to say

The post itself, whole, and nothing before it. Then one line: which day it is dated by, if that is not the day of the one who asked.
