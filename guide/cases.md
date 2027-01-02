---
for: starter
title: What People Build with a Native Element: Two Real Cases
heading: What can you build with a native element?
answer: One element counts the words of a text and calls no service. Another one, Browser-use, opens pages in the Chrome that a person has chosen.
changed: 2027-01-02
next: /under-the-hood/build, /under-the-hood/add-a-tool, /install
---
Each case begins with one wish and ends with what the apps of the node get. Both elements grew from this starter, a native element with no tools.

## “Add a tool that counts the words of a text”

Several apps of one node have to know how long a text is. Without a shared tool, each app counts in its own way, and the numbers differ.

The owner of the node says one phrase to the agent of the element. The agent makes the tool, tries it and shows the result:

```road
asks | You say the phrase | The agent asks what an app sends and what it gets back.
works | The agent makes the tool | It is made of code alone, so it needs no service and no key.
back | The agent tries it | A text of two words comes back with the number 2.
written | The apps learn about it | The new version of the element lists the tool and its example.
```

Every app then sends a text to one address and gets the same number, and no request costs anything. [Add a tool](/under-the-hood/add-a-tool) follows this case command by command.

## “Show this page in my own Chrome”

An app in Telegram has to open a page on the computer of its person, and the computer may be in another city. The app cannot reach that Chrome by itself.

Browser-use is a native element that does this work for all the apps of a node:

```road
asks | The app asks for the list | Browser-use says which Chromes of the person are connected at this minute.
asks | The person chooses and presses | The press belongs to this one page and to this one Chrome.
works | The page opens | Browser-use opens the address once and reads what stands there.
back | The app gets the answer | It holds the title, one sentence and a picture, and the tab stays open.
```

The Claude plan of the node pays for these requests, so the element refuses the apps of other owners.

## What do the two cases have in common?

The apps send both kinds of request in the same way, with the same form of answer and refusal. What differs is the folder `own`: the tools, the services behind them and the pages about them.

## In short

- A tool of code alone costs nothing and is ready after one phrase.
- A tool can also reach something outside the node, such as the Chrome of a person.
- All native elements answer in the same form, so an app learns it once.

## Questions

### How long does it take to build the first tool?

That depends on the work. The tool that counts words is one short program. Browser-use has several tools, its own pages and rules about who may press what.

### Can I offer my element to other people?

Yes, as a starter in the Fractera Marketplace. You set a one-time price and receive half of each sale, and Fractera checks every application before it is published.

### Does every case need a separate element?

A new kind of work needs a new element. Another tool for the same kind of work goes into the element you already have.
