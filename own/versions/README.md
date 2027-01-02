# versions: what changed and how to go back

One page for a version of this element: what was added, changed and removed, why, the proof, the way back. The askers read it at `GET /api/contract/changes?since=<their version>`.

A new one: `npm run own:version -- 1.1.0 "<title>"`, which writes the names of everything that is new, different or gone. The words after each name and the other parts are written by hand, then `npm run own`. The numbers of the tools are frozen in `registry.json` at that moment: a tool that changes afterwards has to raise its own version.

`own.json` keeps what the element had at the last two versions, each thing with a mark of its content. When something changes and no version says so, `npm run own` is red and there is no build. How a line is written: skill `write-a-version`.
