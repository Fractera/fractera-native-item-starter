---
name: Build your own
title: How to Build an AI Tool Server of Your Own, Step by Step
heading: How the starter becomes your own native element
answer: Name the job to the agent of your node. It creates an element from the starter, then you agree on its pages and screens before the code is written.
order: 120
changed: 2027-01-02
next: /under-the-hood/add-a-tool, /under-the-hood/connect-a-service, /under-the-hood/write-its-guide
---
## From the starter kit to a working native element

An element is one program of your node with its own folder, site and agent. A native element does one kind of work for all your apps. The node is the computer or the server where Fractera is installed, and the agent is Claude Code that lives in the element.

The starter has no tools, so you build yours in these steps. The guide of the element grows together with the element, and you see each step on a page of its site:

```road
asks | You name the job | You tell the agent of your node which work the new element should do for your apps.
works | A new element is created | It is a copy of the starter with its own address and its own agent, and with no tools.
written | The home page is written | It says what the element will do and for whom. You give the picture and say what to change.
asks | You choose the place and the screens | The agent shows where people meet the element and what they see. Nothing works behind these screens yet.
works | The tools are added | The agent writes the code after you agree on the screens. If a tool needs a service, its description names the price and who pays.
back | You look and accept | The new version stands beside the working one until you agree.
```

## Why does the page come before the code?

If you read on the page what the element will do, you can change it with one sentence. When the code is ready, the same change takes a new version.

The work goes in stages, and each stage ends with your word:

| The stage | What you decide | Where it stands on the site |
|---|---|---|
| The home page | What the element is, for whom it works and how the page looks | Description |
| The place | Where a person meets the element, for example in the settings of an app | How it works |
| The screens | What a person sees, from the first action to the last | How it works |
| The connection | How a person gives a key or a permission once | Set up |
| The daily use | What happens every day, and what a refusal looks like | How it works |
| The cases | One person, one wish and the way to the result | Cases |

Two more sections come with the starter: Install, and Under the hood with the architecture, the addresses, the skills and the commands.

An agreed screen goes into the guide on the same day, with numbered notes beside it. Until the element works as the home page says, do not give the address of the page to other people.

## What to say

You can use your own words, for example these:

> “Create an element that finds pages on the web for all my apps.”

> “Add a tool that finds pages on the web.”

> “One search should cost no more than one cent.”

Say the first phrase to the agent of your node, and the others to the agent of the new element. If you want another kind of work, for example to keep files for all apps, name that work in the first phrase.

Both agents also understand a voice message.

## Do you need a field, a tool, a service or a new element?

If your element already finds pages on the web, the table shows what each new wish adds:

| You want | What is added |
|---|---|
| To choose the language of a search | A field in the same tool |
| To read the text of a found page | Another tool for the same kind of work |
| A better or cheaper search | A service, while the tools stay as they are |
| To keep files for all apps | Another native element, because the work is different |

## What is ready and what is yours

The table separates what comes with the starter from what you build:

| What the starter already has | What you build in the folder `own` |
|---|---|
| The address of a request and the check of its key | The groups and the tools |
| The form of answers and refusals | The services, their models and prices |
| Long work that continues after a power cut | The pages about your element |
| The records of requests and their totals | The instruction and the skills of your agent |

The left column is the same in every native element, and an update renews it. An update never changes the folder `own`, where your agent builds what is yours.

## What stops the build of a new version

Checks run before a build, and each of these problems stops it:

```tree
A tool without a description, an example or a README | the apps would not know how to use it
A changed tool with its old version number | the apps would not learn about the change
A model named outside the description of a service | another model would require other code
A change in the common part | the next update would remove it
A page that names a missing file or command | the guide would mislead its readers
```

The command `npm run prebuild` runs every check in less than a minute. If a check fails, it says in words what to do.

## In short

- A new element is a copy of the starter with its own address and agent.
- The home page is written first, then you agree on the screens, and the code comes after them.
- The new element has no tools until you ask for the first one.
- Everything you build is in one folder, `own`.
- A new version replaces the working one only after you agree.

## Questions

### Do I need a programmer?

No. You say what your element should do, and its agent writes the code, tries it and shows you the result.

### What does it cost to build an element?

The agent works on your own Claude subscription. The services that your tools call are paid with the keys you choose, and a tool made of code costs nothing.

### What if I need something that the common part of a native element does not have?

Tell Claude Code inside your element what you need. The agent writes down the exception with its reason and your own words, and the check then allows that one changed file.

### Can I have several native elements?

Yes. Each native element does one kind of work for all your apps, and your apps send requests to all of them in the same way.
