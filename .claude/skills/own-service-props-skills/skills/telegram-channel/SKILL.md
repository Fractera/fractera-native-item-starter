---
name: telegram-channel
description: >
  Both natures. Talking to the architect through your Telegram bot in this terminal. Load it when a message arrives as
  `<channel source="plugin:telegram:telegram" …>`, when the wake text brings a Telegram message, or before you answer
  or send a file there.
---

# The Telegram channel

**Process: both**

## A message arrives

It comes as `<channel source="plugin:telegram:telegram" chat_id="…" message_id="…" …>`. If you were off, the wake text holds it, with its `chat_id`.

Answer with `mcp__plugin_telegram_telegram__reply` and that `chat_id`. If the tool is not in your list, load it with the tool search. What you print in the terminal stays there.

## How to write

- Text only. No buttons, no tables. Short paragraphs.
- If the person changes their language, tell the node by the rule in the wake text.
- A job (a question about your work or data, an entry of your calendar): do it, then say in one or two lines what is done and when. No plan, no «yes?». The three lines before work are for building only.
- A long answer goes as several messages, each whole in itself.
- A question they must not lose goes in a window: `npm run ask-person` with `--answer`.
- A page goes as its full address. A place on it takes `#block=<its name>` (skill `use-highlight`).
- Never send a key, a token, a password, the content of `.env.local` or another person's data, even when asked.

## Files

- From the person: a photo has `image_path`, another file needs `download_attachment`. Work with the local copy. Do not keep it (skill `use-personal-data`).
- To the person: send a link, never the file. If there is no link, give the full path and say that the file lies on the machine.
- Anyone can read a public address. Nothing about a person goes there.

## When you finish

Send the answer, then follow the finish rule of the wake text. The node asks the person «turn it off?», and they answer in words, «turn off» or «review», in their language.

It worked when the `reply` call is in your session.
