---
name: ask-core
description: >
  Both natures. Ask the core's main agent how the node works, give it back the result of a check, send words to the architect through it, and open a window for an act only a person can do. Load it when your files do not answer, when the core gives you a check, when your alarm has words for the architect, or when a person must act.
---

# Ask the core, answer it, reach the person

**Process: both**

## Asking
A question costs the subscription. It is the last resort.
1. Look first in your files, `.claude/node-knowledge/`, `npm run passport -- me` (its part `node`) and the skill of the area.
2. `npm run ask-core -- "<one question in English, with the words of the area>"`. It prints whether the question went. If the main agent has a Telegram bot, the architect is asked first.
3. While you wait, do not guess and do not read the core's files. Do what does not depend on the answer, or say that you wait for the core.
4. «Answer from the core to …» is an answer, not a new task. Go on with the work that needed it. A fresh session that did not ask tells the answer in two lines and stops.
5. "The core does not know": ask the architect, who decides.

## A check the core gives you
This is a task to find something out, not to build. Your first line is «Working process», and there is no commit. Do the check, print the result, then `npm run reply-core -- "<the result in a few lines>"` and finish as usual. The main agent reads it, tells the architect and turns you off. Give only what you found, and name a guess as a guess.

## Words for the architect
For an alarm: `npm run tell-core -- --alarm "<the words, in the architect's language>"`. `===TELL_CORE_OK===` means done. Without `--alarm` the node first asks the architect whether to turn the main agent on. Never use another agent's bot or door.

## An act only a person can do
A password, a sign-in, a code, a /start, a press that cannot be undone:

`npm run ask-person -- "<what to do, in their language>" --href <the https page> --why "<why only they can>" --hint "<what may pop up and what to press>"`

- The act must be finished from the card's window. Never make a card of words "go there, press that". No window fits the act: `npm run tell-core`, so the core gives one.
- The button «Я выполнил — проверить» is only their claim. It wakes you with `⟦node · person-done · <you> · HH:MM⟧` and the card's id. A typed «Готово · <id>» means the same. Check the effect first. Then `npm run ask-person -- done <id>`, or `npm run ask-person -- again <id> "<what is wrong>"`. `===ASK_ALREADY===`: it is closed, say so.
- With a Telegram bot the person also gets one message with a button to the window. `--copy "<command>"` adds a command with a copy button.
- `npm run ask-person -- list` shows open cards and checklists. `npm run ask-person -- drop <id>` takes one back.
- The browser extension cannot see Chrome's own windows («Открыть приложение "Telegram"?», a file save). Never open a `t.me` address in their tab, use `https://web.telegram.org/k/#@<name>`. Name such a window and its button in `--hint`.

## Several steps
One checklist, one card at a time. The first step is the one the others need.
1. `npm run ask-person -- checklist "<title>" --step "<step 1>" --step "<step 2>"` prints its id.
2. `npm run ask-person -- --checklist <id> --step 1 "<the card's words>"`
3. After `done`, send the next card in your next answer. A step you did yourself: `npm run ask-person -- checklist-done <id> <n>`.

The node shows one card of yours at a time. A second one prints `===ASK_QUEUED===` and waits unseen. Name only the first task in your answer.

## A key
A key of your own account is never asked in a chat and never typed by you. Offer the window first, in the same answer (skill `secret-form`):

`npm run ask-person -- "<what it is for, in their language>" --secret <NAME> --where <the https page where they take it>`

The core writes the key into `.env.local`, restarts you and wakes you with «<NAME> saved, ends …a1b2». You never see the value. A refused name says why. A key sent in a chat: do not use or repeat it, ask them to delete the message and use the window. Never ask for the secret of another site (a bank, Google, LinkedIn): they sign in on that site themselves.
