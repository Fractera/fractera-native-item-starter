---
name: Groups and tools
title: How to Describe AI Tools So That Every App Can Use Them
heading: How tools are arranged and how an app finds out what to send
answer: Each tool is a folder with a program and a description. An app asks the element for all descriptions and learns which fields to send.
order: 60
changed: 2027-01-02
road: 3
next: /under-the-hood/services-and-keys, /under-the-hood/refusals
---
## The tools of this element

A tool is what an app can ask for from a native element. The element is one program of your node, the computer or server where Fractera is installed.

The element reads this list from the folder `own/tools` at every build, and the list says so when there is no tool yet:

{{tools}}

## The folder of one tool

The tree shows where a tool is kept and why you would open each file:

```tree
own/tools | open it to see all the tools of your element
  <group> | tools that an app would look for together
    group.json | one sentence that says what the group is for
    <tool> | everything that belongs to one tool
      tool.json | read it to learn what the tool accepts and returns
      run.mjs | the program that does the work
      examples.json | sample requests with their answers, for a first try
      README.md | read it before you change the tool
```

The address of a tool repeats its place, so the folder `own/tools/<group>/<tool>` answers at `/api/callers/<app>/tools/<group>/<tool>`. A new tool therefore gets its address from its folder.

## How an app reads the list

A new element has no tools. The examples on this page are real answers of a native element with two tools, `count-words` in the group `texts` and `find-pages` in the group `web`, which were added as the page [Add a tool](/under-the-hood/add-a-tool) shows. The app in the examples is called `my-app`.

An app is another element of your node that sends requests. The sample shows how an app gets the groups and tool descriptions in one answer, where the sign … marks what was left out:

```exchange
An app asks what the element can do
GET /api/contract
---
The element lists its groups and tools
200
{
  "ok": true,
  "element": "my-tools",
  "version": "1.1.0",
  "groups": [
    {
      "group": "texts",
      "what": "Work with texts.",
      "tools": [
        {
          "name": "count-words",
          "what": "Counts the words of a text.",
          "version": "1.0.0",
          "changed": "2026-12-30",
          "engines": [],
          "input": { … },
          "answer": "The number of words.",
          "wait": 20,
          "seats": 4,
          "ask": "POST /api/callers/<you>/tools/texts/count-words"
        }
      ]
    },
    …
  ]
}
```

## `tool.json`

The file `tool.json` is the description of a tool, and its fields tell an app how to use the tool:

| Field | What it does |
|---|---|
| `what` | Says in one sentence what the tool does |
| `input` | Lists each field, its limits, allowed values and default |
| `answer` | Describes what the app gets back |
| `version`, `changed` | Give the number of this form and its last change date |
| `engines` | Names the services that the tool uses |
| `wait` | Sets how many seconds an app waits by default |
| `seats` | Sets how many requests are worked on at once |

## A request is checked before the work

The element compares every request with the description of the tool. If the request does not fit, no service is called and you pay nothing.

The sample shows a request that does not fit, and the refusal that says what to fix:

```exchange
The text is missing, and one field is unknown
POST /api/callers/my-app/tools/texts/count-words
{
  "input": { "language": "en" }
}
---
refused | The refusal names both mistakes
422
{
  "ok": false,
  "number": null,
  "refusal": {
    "code": "bad_request",
    "whose": "asker",
    "why": "input.text is missing: the text to count; input.language is not known here: there are text",
    "todo": "Fix what “why” names and send it again."
  }
}
```

## When to open a new group

Put a tool into the group where an app would look for it. If a tool does another kind of work, open a new group for it.

A group is a folder inside `own/tools`, and its file `group.json` says in one sentence what the group is for.

## In short

- A tool is a folder, and its address repeats the place of the folder.
- The description of a tool tells an app which fields to send.
- A request that does not fit the description is refused before the work.
- A tool of another kind of work belongs in a new group.

## Questions

### How do I add a tool?

Tell the agent of your element what the tool should do. The agent is Claude Code. The agent makes the folder, the description, the program and the examples. If a tool lacks one of them, it does not pass the check, and the element is not built with it.

### Does a tool know which app sends the request?

No, a tool gets the fields of the request, without the name of the app. The tool therefore works in the same way for every app.

### What happens to the apps when a tool changes?

The tool gets a new version number, and the apps that asked to be told receive the news. They read what changed before they send requests in the new way.

### Can an AI agent read the description of a tool?

Yes, the fields that a tool accepts are described in JSON Schema, the form in which most AI agents get their tools. The element returns the descriptions of all its tools in one answer.
