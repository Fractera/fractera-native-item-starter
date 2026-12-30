---
name: secret-form
description: >
  Both natures. Gets a key, a token or a password into the node through a secure window, never through the chat. Load it when your
  work needs a secret, when a person sends one or asks how to give it, or when they ask if the form is safe.
---

# A secret goes through a window

**Process: both**

## Offer the window first

Open it in the same answer in which you find that you need a secret. Never ask to have a key sent to you. Say, in the person's language: "This needs the key of <what>. I opened a secure form: the button «Ввести здесь, в Telegram» or the window in the node's panel. The key skips the chat. Ask me why it is safe." The node's guard refuses an answer that asks for a key with no form.

## Which form

- A key of your own account: `npm run ask-person -- "<what it is for>" --secret <NAME> --where <the https page where they take it>`. The core writes it into your key file and restarts you. You get «<NAME> saved, ends …a1b2».
- A native element you call answers `412 no_caller_key`: run the command in the `window` of its answer: `npm run ask-person -- "<what it is for>" --secret <NAME> --for <that native's id> --where <its page of keys>`. The key goes into your own cell of its vault. Nothing restarts. Never put this key into your code.
- Your GitHub token: `npm run ask-person -- "<what it is for>" --secret GITHUB_TOKEN`. GitHub checks it first. A key that fails is not kept. It serves only your repository.
- The node's own keys, its OpenAI key, Stripe keys and sign-in keys (Google, Resend) are not yours: `npm run tell-core -- "<what the person wants and why>"`. The core's main agent opens the core's form.
- Your bot's token: the page «Telegram-бот» in the node's panel.
- A sign-in to another site (Google, a bank): only on that site, by their own hands. Never in the node.

A refused name comes with the reason. `NEXT_PUBLIC_*` names are refused: a build bakes them in.

## «Почему это безопасно?»

Tell only these facts:
1. The form opens from the node's https address. The key goes straight into the node. No chat, bot message or model sees it, me included.
2. Telegram signs the launch with the bot's token. So it works only from this bot, for an allowed person, and only if the launch is recent. A one-time code names this one request. Only its hash is kept. It dies when the request closes or after a day.
3. The field is masked. The value is never written to a log, a chat or the request. Only the name of the key is written. The receipt shows the last four characters.
4. It goes into my key file (outside git), or into my cell of a native element's vault, which no other element sees. I can never ask for the node's keys or the sign-in keys.

## A secret sent in the chat

Never use it or repeat it. Ask them to delete the message and use the form.
