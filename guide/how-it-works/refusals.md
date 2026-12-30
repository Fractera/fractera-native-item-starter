---
name: Refusals
title: AI Service Error Codes: What Each Refusal Means
heading: Why a request was refused and what to do
answer: A refusal says what happened, who has to act and what to do next. The words are the same in every native element, so an app learns them once.
order: 30
changed: 2026-12-30
road: 2
next: /how-it-works/long-work, /stay-in-control
---
## How to read a refusal

```exchange
The headquarters asks for a voice-over and has given no key for it
POST /api/callers/hq/tools/sound/voice-over
{
  "number": "film-7-voice",
  "input": { "text": "The bay is quiet. The ice sings under the boots. Nobody is in a hurry." }
}
---
refused | The element says what is missing
412
{
  "ok": false,
  "number": "film-7-voice",
  "refusal": {
    "code": "no_key",
    "whose": "asker",
    "why": "“hq” pays for Sample speaker with its own key and has not given one yet",
    "todo": "Whoever pays types the key once, in the window that “window” names. Then send the same request again.",
    "window": "npm run ask-person -- \"<why, in your person's language>\" --secret SAMPLE_SPEAKER_KEY --for starter --where https://fractera.ai"
  }
}
```

| Part | What it answers |
|---|---|
| `code` | What happened, in a word that a program can act on |
| `whose` | Who has to act: the app, the architect, the outside service or the element |
| `why` | The exact reason of this very case |
| `todo` | The next act |
| `retryAfter` | In how many seconds to come again. It stands only where waiting helps |
| `window` | The window in which a person types a key. It stands only where a key is missing or was not accepted |

## Was anything paid?

A refusal before the work costs nothing and leaves the number free. Correct the request and send it under the same number.

Once the work has begun, the number is spent. A new attempt takes a new number, so that a program which repeats by mistake does not pay for the same thing again and again.

## Every refusal, by who has to act

{{refusals}}

## Try the refusals for free

The sample voice-over plays a paid service. The key you type for it decides what happens, so an app can be tried on every bad day before a real service stands behind the tool.

| Type this key | The answer |
|---|---|
| `wrong` | `key_refused` |
| `empty` | `no_money` |
| `silent` | `service_silent`, after five seconds |
| `refuses` | `service_refused` |
| `breaks` | `broken` |
| any other word | The voice-over |

## In short

- Read `whose` first: it says who has to act.
- `todo` names the next act, and `retryAfter` the time to wait.
- A refusal before the work is free, and the same number can be used again.

## Questions

### Does a refused request cost money?

Before the work has begun, never. After that the outside service may have taken its price, and the journal shows what it reported.

### Who sees the refusals of my app?

The app itself, one by one. The architect of the node sees how many there were, which ones and for whom, without the words of the requests.

### Can a tool have refusals of its own?

A tool chooses a word from this dictionary and explains its own case in a sentence. The dictionary is shared by all native elements, so an app never meets a word it does not know.

### What does the element do when it is overloaded?

It says that it is busy and in how many seconds to come again. The request was not taken, so it can be sent once more under the same number.
