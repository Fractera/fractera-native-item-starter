# versions: what changed and how to go back

One page for a version of this element: what is new, why, the proof, the way back. The askers read it at `GET /api/contract/changes?since=<their version>`.

A new one: `npm run own:version -- 1.1.0 "<title>"`, then its four parts by hand, then `npm run own`. The numbers of the tools are frozen in `registry.json` at that moment: a tool that changes afterwards has to raise its own version.
