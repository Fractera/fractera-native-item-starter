---
name: Long work and events
title: Long-Running AI Jobs: Wait, Come Back or Be Told
heading: What happens when AI work takes a long time
answer: The app stays at the door as long as it wants. Then it takes a number, goes on with its own work and comes back when the element knocks.
order: 40
changed: 2026-12-30
road: 5
next: /stay-in-control, /how-it-works/refusals
---
## Three ways to get an answer

### Wait at the door

The app says in `wait` how many seconds it stays. Work that ends in this time comes back at once, as the answer to the same request. An app that says nothing waits as long as the sheet of the tool advises.

### Take a number and come back

```exchange
The headquarters asks for a voice-over and does not wait
POST /api/callers/hq/tools/sound/voice-over
{
  "number": "film-7-voice",
  "order": "209",
  "wait": 0,
  "input": { "text": "The bay is quiet. The ice sings under the boots. Nobody is in a hurry." }
}
---
works | The work has begun, and the answer says where to look
202
{
  "ok": true,
  "number": "film-7-voice",
  "state": "working",
  "look": "/api/callers/hq/jobs/film-7-voice"
}
---
back | A second later the headquarters looks there
GET /api/callers/hq/jobs/film-7-voice
{
  "ok": true,
  "number": "film-7-voice",
  "state": "done",
  "answer": { "parts": 3, "seconds": 3.7 },
  "files": [
    { "name": "part-1.wav", "type": "audio/wav", "bytes": 15404, "url": "/api/callers/hq/jobs/film-7-voice/part-1.wav" },
    …
  ],
  "engine": "speaker",
  "cost": { "micros": 0, "payer": "asker" },
  "ms": 961
}
```

### Ask to be told

The app names the events it wants to hear about and a door of its own. The element knocks there once for each event.

```exchange
The headquarters says what it wants to hear
POST /api/callers/hq/events
{ "want": ["job.ended", "sound/part-ready"], "door": "/api/job-done" }
---
back | The element knocks when the first part is ready
POST /api/job-done
{
  "id": 1798601934268,
  "event": "sound/part-ready",
  "number": "film-7-voice",
  "note": "part 1 of 3"
}
```

A knock carries the name of the event and the number of the request, without a word of the answer. The app comes and takes the answer with its own key.

## What an app can hear about

{{events}}

An app that was asleep reads its box when it wakes. The box keeps the last five hundred events and gives those that came after the one the app knows: `/api/callers/<app>/events?after=<id>`.

## If the power goes off

A voice-over of three parts is written down part by part. After a cut the element goes on from the part that was not finished. The parts that were ready are neither spoken nor paid again.

## Stop a job

The app sends `DELETE` to the address of its number. A request that waits for its turn leaves the line, and one that is being worked on is broken off. The number is spent, and the journal keeps a line about the stop.

## How long an answer waits for you

The words and the files of an answer lie for a day after the end. The number is remembered for ninety days: an old request sent again by mistake gets the refusal `answer_gone` and is not done anew.

## In short

- Short work comes back at once, long work gives a number.
- The app looks by itself or asks to be told.
- An answer is kept for a day, its number for ninety days.

## Questions

### How many long jobs run at the same time?

As many as the sheet of the tool allows. The next ones wait in a line. When the line is full the app is told to come again in a minute.

### What if my app is off when the element knocks?

The event waits in the app's box, and the app reads it when it is back. The element knocks once and does not repeat.

### Can an app see the jobs of another app?

No. The key of an app opens its own numbers alone.

### What does the same request under the same number do?

It joins the work that is going on already, or gets the answer that is ready. The work is not begun a second time.
