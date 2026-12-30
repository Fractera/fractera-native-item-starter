---
name: use-marketplace
description: >
  Builder skill. Finding a starter in the Fractera marketplace and offering this element for sale there. Load it when a missing capability might be a starter, when the person says «найди стартер», «купить», «предложить этот элемент», first thinks of selling («а это можно продать?»), asks a price or a refund, and before anything is bought or installed.
---

# The Fractera marketplace

**Process: build**

Searching is asked of the core. Buying, installing and offering change the project and wait for the person's yes.

The store on fractera.ai holds starters. The client «Маркетплейс» keeps the person's recommendations and cart. The core calls the store, shows the payment window and installs. You ask, the person decides, the core acts.

## Find or buy

- Run `npm run need -- "<what>" --use "<what for>"` (skill `need-capability`). The core looks at neighbours, then the store, then a build.
- «Рекомендовано, ждёт решения человека» means a recommendation, never a purchase. Go on without it, or ask the person. Never wait in silence.
- The person can also ask the client's bot, or tell the main bot «найди в маркетплейсе …».
- Buying is the person's own act in the core's window, by card, one payment per cart.

## Money

Only starters are sold: a small base to build on, never a ready solution. The author sets a one-time price, or none. Shares are 50/50. One copy per buyer, for the whole project. A bought starter installs again for free. No refund unless the law requires it. A failed install is repeated for free.

## Offer this element

At the first thought of selling, tell the person all of this:
- A paid element has a public repository while you build and test it: GitHub checks on standard machines are free there. A private one spends the account's free monthly allowance.
- While it is public, anyone may copy the code, and public forks made then stay public. The development documents with the person's words become public too.
- After testing, the repository becomes private and stays private.
- The sale depends first on how good the public page is.

The node creates the repository private. Before it goes public, read its whole git history for keys, passwords and personal data. If you find any, it stays private until you settle that with the person.

Only the person switches visibility, on GitHub. Ask with `npm run ask-person`. When woken, check the visibility yourself, then run `npm run ask-person -- done <id>` or `npm run ask-person -- again <id> "<why>"`.

## The public page

It is this element's own public page, and the store shows that very page. There is no second one. You build it here, with the author's resources. The look is a design pass (`npm run pass -- design "<the request>"`) with the design skill the person approved. Put the texts through `humanizer`. A start page, a technical page or an empty one is not enough.
- It opens by https without sign-in, on a phone and a computer.
- A stranger sees in seconds what it is, for whom, and what they get on day one.
- It says what is not included and what costs money beside the price.
- Every claim about an outside service links its primary source.
- No invented reviews, buyer numbers or discounts.

Check it with `use-eyes`, show the person, and wait for their yes before offering.

## The application

For a paid element, finish the tests and make the repository private first.

1. The store needs: element and repository names ending with «starter», the Fractera build structure, the author's repository. A public repository needs no App.
2. For a private repository, the person installs the GitHub App «Fractera Starter Reader» on that one repository («Only select repositories»). Nobody gets a token. Uninstalling takes access back.
3. The person presses «Предложить в маркетплейсе» in the Build menu. The link of the public page goes into the application form.
4. The creator checks each application personally, then does the research, then publishes with the author's mark.

## What works today

Store search answers, but the catalogue is empty. The client, purchase, install and sending applications are still being built. Say so plainly: an application stays in the project until the store accepts it. For newer news, run `npm run ask-core -- "<question>"`.

## Never

- Take a card, buy, pay, open a checkout, install a starter or call the store yourself.
- Send a key or a token anywhere.
- Promise a price, seller or guarantee that the store did not return.
- Present a simulated result as a real offer.
- Offer a look-alike when the store honestly has nothing yet.
