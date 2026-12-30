---
name: use-eyes
description: >
  Builder skill. Look at a page of this element in a windowless browser: click, take a picture, find errors and covered parts. Load it before you show a built page, before «done» on anything a visitor sees, or when a layout may be wrong.
---

# See it before you show it

**Process: build**

```
npm run eyes -- <address> [--click "<text or css>"]… [--measure "<css>"]… [--top] [--width 390] [--dark] [--full]
```

- Address: `http://localhost:<your port>/<path>`. The port is in `npm run passport -- me`. On a dedicated server a path like `/<path>` works too.
- Only pages of this element. A neighbour's address or the internet is refused there. For another service's screen where the person works (DNS, Google keys), load skill `connect-own-domain`.
- `--click`: opens a menu or a tab before the picture. Several clicks run in order.
- `--width 390`: a phone. `--dark`: the dark theme. `--full`: the whole page. `--top`: back to the start, for a page that scrolls itself.

## Read the result

It prints the title, the answer of the page, its errors and the picture's path in `logs/eyes/`. Each `--measure` gives a box and «виден» (seen), «ПЕРЕКРЫТ: <who>» (covered) or «вне экрана» (off screen).

Open the picture and look. Numbers miss a hole, a broken rhythm or a colour lost in the dark.

Check a visitor's page on the desktop and with `--width 390`. Say the address, width, theme and clicks, and what you saw.

## Traps

- `===EYES_FAILED===` or `===EYES_NO_BROWSER===`: tell the person in one line, with what it printed. Never say the page looks right without a picture.
- «this node's core has no eyes door yet»: the architect has to update the node.
