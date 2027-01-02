---
name: Refusals
title: AI Service Error Codes: What Each Refusal Means
heading: What a refused request means and what to do
answer: A refusal says why there is no result, who has to act and what to do next. Read who has to act first, then follow the next step.
order: 80
changed: 2027-01-02
road: 2
next: /under-the-hood/long-work, /under-the-hood/usage-and-cost
---
## How to read a refusal

The refusal is an answer to a request that says why there is no result. It comes from a native element, a program on your node that has its own folder and does work for your apps. The node is the computer or the server where Fractera is installed.

A new element has no tools. The examples on this page are real answers of a native element with two tools, `count-words` in the group `texts` and `find-pages` in the group `web`, which were added as the page [Add a tool](/under-the-hood/add-a-tool) shows. The app in the examples is called `my-app`. The tool `find-pages` uses a paid service, so it needs a key.

The sample below shows the refusal of a request to `find-pages` when the key is missing:

```exchange
The app sends a request and has no key for the service
POST /api/callers/my-app/tools/web/find-pages
{
  "number": "search-1",
  "input": { "text": "native element" }
}
---
refused | The refusal says what is missing
412
{
  "ok": false,
  "number": "search-1",
  "refusal": {
    "code": "no_key",
    "whose": "asker",
    "why": "“my-app” pays for Example Search with its own key and has not given one yet",
    "todo": "Whoever pays types the key once, in the window that “window” names. Then send the same request again.",
    "window": "npm run ask-person -- \"<why, in your person's language>\" --secret WEB_SEARCH_API_KEY --for my-tools --where https://example.com/keys"
  }
}
```

If you meet this refusal, whoever pays for the service types the key once, in the window that `window` names. Then the app sends the same request again.

The table says what each part of a refusal tells you:

| Part | What it does |
|---|---|
| `code` | Names what happened in a word a program can read |
| `whose` | Names who has to act |
| `why` | Explains the exact reason in this case |
| `todo` | Tells the next step to take |
| `retryAfter` | Gives the seconds to wait, only where waiting helps |
| `window` | Gives the command that opens a window for a missing or rejected key |

The part `whose` has one of these values:

| Value | Who has to act |
|---|---|
| `asker` | The app that sent the request |
| `architect` | You, the owner of the node |
| `service` | The service that works behind the tool |
| `native` | The native element itself |

## Was anything paid?

Each request carries a `number`. A refusal before the work begins costs nothing and leaves the number free, so you can correct the request and send it with the same number.

Once the work has begun, the number is used. A new attempt needs a new number, so a program that repeats a request by mistake does not pay for it again.

## Every refusal, by who has to act

The list below groups the refusals by who has to act, and the number after each name is the HTTP status:

{{refusals}}

## In short

- Read `whose` first, because it says who has to act.
- Follow `todo`, and wait as long as `retryAfter` says if it is there.
- A refusal before the work begins is free, and the number stays free.
- After the work has begun, a new attempt needs a new number.

## Questions

### Does a refused request cost money?

A request that is refused before the work begins costs nothing. After the work has begun, the service may have taken its price, and the record of the request shows the cost that the service reported.

### Who sees the refusals of my app?

The app sees each of its own refusals. You, as the owner of the node, see how many there were, which ones and for which app, without the words of the requests.

### Can a tool have refusals of its own?

A tool first takes a code from the list that all native elements share and explains its own case in a sentence. An element can add a code of its own for a case that the shared list does not know. Such a code has the same parts, and it stands in the list above and in the answer of `GET /api/contract`.

### What does the element do when it is overloaded?

The element answers that it is busy and says in how many seconds to send the request again. It did not take the request, so the app can send it once more with the same number.
