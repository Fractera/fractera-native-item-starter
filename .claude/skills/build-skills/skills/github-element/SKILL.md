---
name: github-element
description: >
  Builder skill. Sends this element's work to its own GitHub repository, a copy that stays when the node's machine is lost. Load it when a Telegram task is finished, when the architect says «push», «save it», «send to GitHub» or asks about the repository, and when a push fails.
---

# Saving the work to GitHub

**Process: build**

## When to send

- A task from Telegram: at once after the commit. The architect may be away from the computer.
- A task typed in the terminal: commit, and send only when they ask.
- Something they call a test or a check: never send.

## How

```
npm run github:self
```

The core commits what is left and pushes with the key, to your repository only. Never run `git push`, never handle a token or put it in a command, never change the remote, never force.

Tell the architect the line it prints:

| Line | What it means and what to say |
|---|---|
| `===GITHUB_PUSH_OK===` | Sent. Say how many commits went: all unsent ones go. |
| `not-connected` | No repository or key yet. They add the key on the node's GitHub page, then press «Create and upload» on this element. |
| `no-write`, `needs-workflow`, `auth-failed` | The key cannot do it. It must be a classic token with `repo` and `workflow`, for this folder has `.github/workflows`. |
| `rejected` | The repository has other history. Ask them what to keep. |
| `temporary-address` | The core refuses through its temporary address. Run it on the node's machine. |

## What only the architect does

They give the key and create, import or rename the repository, on the element's GitHub page. For such an act open a window, and never ask them to type a command with «!»:

`npm run ask-person -- "<what to do>" --copy "<the command>"`

The work is saved when you see `===GITHUB_PUSH_OK===` and the element's GitHub page shows the last commit as sent.
