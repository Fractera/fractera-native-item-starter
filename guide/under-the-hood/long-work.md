---
name: Long work and events
title: Long-Running AI Jobs: Wait, Come Back or Be Told
heading: What does your app do when the work takes minutes?
answer: Your app can wait for the answer, come back for it later or ask to be told when something happens to the request.
order: 90
changed: 2027-01-02
road: 5
next: /under-the-hood/usage-and-cost, /under-the-hood/refusals
---
If the work behind a tool takes minutes, your app does not have to wait for it. The app is the element that sends the request, and an element is one program of your node with its own folder, site and agent. The node is the computer or the server where Fractera is installed.

A new element has no tools. The examples on this page are real answers of a native element with two tools, `count-words` in the group `texts` and `find-pages` in the group `web`, which were added as the page [Add a tool](/under-the-hood/add-a-tool) shows. The app in the examples is called `my-app`. The work of `count-words` is short, and long work answers in the same form.

## Three ways to get an answer

You choose the way that fits how your app works. The app can wait, look again later or ask the element to tell it.

### Wait for the answer

If the app can stay connected, it says in the field `wait` how many seconds it will wait. When the work ends in this time, the answer comes back to the same request.

If the app does not send `wait`, the element waits as long as the description of the tool advises.

### Come back later

If the app has other things to do, it can take the number of the request and read the answer later. This sample shows a request that does not wait, and how the app gets its result:

```exchange
The app sends a request and does not wait
POST /api/callers/my-app/tools/texts/count-words
{
  "number": "letter-8",
  "wait": 0,
  "input": { "text": "A native element does one kind of work for all your apps." }
}
---
works | The work has begun, and the answer says where to look
202
{
  "ok": true,
  "number": "letter-8",
  "state": "working",
  "look": "/api/callers/my-app/jobs/letter-8"
}
---
back | Later the app looks at this address
GET /api/callers/my-app/jobs/letter-8
{
  "ok": true,
  "number": "letter-8",
  "state": "done",
  "answer": { "words": 12 },
  "cost": { "micros": 0, "payer": "nobody" },
  "ms": 45,
  "version": "1.0.0"
}
```

### Be told

If you do not want the app to keep checking, it can name the events it wants and an address of its own. This sample shows how the app asks to be told about events:

```exchange
The app says what it wants to hear about
POST /api/callers/my-app/events
{
  "want": ["job.ended", "contract.changed"],
  "door": "/api/job-done"
}
---
The element has written it down
200
{
  "ok": true,
  "who": "my-app",
  "want": ["job.ended", "contract.changed"],
  "door": "/api/job-done"
}
```

The element sends to that address only the name of the event and the number of the request, never the answer. The app then reads the answer with its own key.

## What can an app be told about?

The list below shows the events that an app can ask for:

{{events}}

If your app was off, it can read the last five hundred events at `/api/callers/<app>/events?after=<id>`. This sample shows the events that the app receives from that address:

```exchange
The app reads its events
GET /api/callers/my-app/events?after=0
---
One request has ended
200
{
  "ok": true,
  "who": "my-app",
  "want": ["job.ended", "contract.changed"],
  "door": "/api/job-done",
  "came": [
    { "id": 1798632395682, "event": "job.ended", "number": "letter-8" }
  ]
}
```

## What happens if the power goes off?

A tool can save every finished part of its work. If the tool does this, after a restart it continues from the first part that is not finished.

The parts that are already done are not paid for again. So a power cut does not make you pay twice for the work that the tool saved.

## Stop a request

If you no longer need the result, the app sends `DELETE` to the address of the request number. A request that waits for its turn leaves the queue, and work on a running request is stopped.

The number of a stopped request cannot be used again. If you want the work after all, send a new request with a new number.

## How long is an answer kept?

The element keeps an answer until the end of the next day, so your app has to read it before then. After that, the answer is no longer there.

The number is remembered for ninety days. If an app sends the old request again in this time, it gets the refusal `answer_gone`, and the work is not done again.

## In short

- Your app can wait for the answer, come back later or ask to be told.
- A message about an event never contains the answer.
- An answer is kept until the end of the next day, and its number for ninety days.

## Questions

### How many long requests can run at the same time?

The description of each tool sets how many of its requests can run at once. Other requests wait for their turn, and when the queue is full, the app is told to try again in a minute.

### What if my app is off when an event happens?

The element keeps the event in a list for that app. The app can read the list when it works again.

### Can one app see the requests of another app?

No, an app cannot see them. The key of an app opens only its own requests.

### What happens if an app sends the same request with the same number again?

If the work is still running, the request joins it, and if the answer is ready and still kept, the app gets that answer. The work is not started a second time.
