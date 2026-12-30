---
name: voice-of-the-guide
description: >
  Builder skill. How the pages of this element's site and its README sound: one manner for explaining, one for reference, and the
  list of words. Load it before the first sentence of a page, and again to correct a page that is written.
---

# The voice of the guide

**Process: build**, in the texts pass alone. It runs on Sonnet. In another pass: `npm run pass -- texts "<which pages, and the facts for them>"`.

A page is written in one of two manners. Decide which one before the first sentence. One page may hold both: it explains first, the reference stands under its own heading.

| The reader asks | Manner |
|---|---|
| What is it, why do I need it, what happens when I use it | Explaining |
| What are the parts, what does this file, command or field do | Reference |

## Explaining

The pattern is the documentation of Claude Code. It was measured on five of its pages, and not a phrase of it is copied here.

1. **Open with what the thing is.** The first sentence names the thing and says what it is. The second says when to use it. The third says what the reader gets.
2. **Put the condition first.** “If …”, “When …”, “To …” open more than a quarter of the sentences. The reader learns whether the sentence is about them before they read it.
3. **Speak to “you”** in every third sentence. The other sentences have a real subject: the app, the element, the agent.
4. **Say what follows.** After a fact comes its result for the reader: “so”, “because”, “otherwise”.
5. **Fourteen to sixteen words** in a usual sentence, twenty-five in a long one. A sentence of five words is rare, and two in a row are an advertisement.
6. **Two sentences in a paragraph,** three at most.
7. **A heading is what the reader does or asks:** “Add a tool”, “Choose who pays”.
8. **Name the limit where it matters,** in the same paragraph, with what to do instead.

## Reference

The pattern is the documentation of Next: its guide for contributors, public under the MIT licence at https://nextjs.org/docs/community/contribution-guide. Its rules are told here in our words.

1. **The first sentence defines the thing.** Nothing comes before it.
2. **Then a sample that works,** the smallest one, taken from this element today.
3. **Then the parts:** a list where every row is the name and what it does, in the same form from the first row to the last.
4. **The verb is in the active voice** and says what can be observed: “returns a list”, “writes one record”, “stops the request”.
5. **Repeat the name** instead of “it” or “this”.
6. **No “easy”, “just”, “simply”, “powerful”.** No comparison and no history.

## The words

One thing has one name on every page. The left column is the only one a reader sees.

| We write | It is | Never |
|---|---|---|
| app | the element that sends a request | caller, asker, client |
| tool | what an app can ask for | function, capability |
| service | what works behind a tool: a model, a paid API, a program | engine, provider. The folder is `own/engines`: name it once, as a folder |
| description of a tool | the file `tool.json` | sheet, passport, card |
| address | where a request is sent | road, door, route, endpoint, branch |
| record | what is written down about one request | line, entry, trace |
| refusal | an answer that says why there is no result | error, “no” |
| cost | what a request took in money | bill, spend |
| node | the computer or the server where Fractera is installed. Explain it at the first use on a page | machine, system |
| element | one program of the node with its own folder, site and agent. Explain it at the first use | unit, module, microservice |
| agent | Claude Code that lives in the element | bot, assistant |
| you | the owner of the node | the architect, the user |

## The page is read in translation

Many readers open the page through the translator of their browser. A sentence that breaks there is a bad sentence in English too.

- A whole sentence always: a subject and a verb. “Asked once, paid once.” falls apart.
- No idiom and no wordplay. “Every other request” becomes “every second request”: write “all other requests”.
- A word with two meanings gets the word that has one: not “bill” but “cost”, not “charge” but “price”, not “run out” but “the balance is zero”.
- An address, a command, a file name and a field stand in backticks: they are not translated.

## So and not so

| Not so | So |
|---|---|
| The sheet says what the tool needs, so the asker takes the short road. | Each tool has a description. An app reads the description once and then knows which fields to send. |
| One bill you cannot read becomes a list of who spent what. | The element writes down the cost of every request. To see which app spent the money, open the list of apps. |
| Asked twice, paid once. | If an app sends the same request again with the same number, the element returns the first answer and does not pay for it a second time. |
| Covers, texts, voice-overs: one service for every app. | A native element does one kind of work for all the apps of your node. |

## The order of work

1. Name the reader's question and the manner. Open the page with its answer.
2. Take the facts from the code and from live answers. What you did not see today is not written.
3. Write. Then read every sentence against the numbered rules of its manner and against the list of words.
4. Run the page through `humanizer`.
5. Read it in translation, in the language of your person, in a real browser. Correct the English sentence that broke, never the translation.
6. Look at the page on a phone and on a computer.
