# development: the plan, the steps and the proofs of the work on this element

Written by the element's agent as the work happens, in English. A person's own words stay as they were said, inside «quotes», with their meaning in English beside them. How a step is planned, proven and closed: skill `use-development-docs`.

| File | What it holds | When it is read |
|---|---|---|
| `current-step.md` | where the work stands: the step, the last commit, the next action, what the person decided | at every start, first |
| `pre-steps/` | what came in while something else was being done, in the words it came in; the done ones in `handled/` | at every start and at the end of every part |
| `steps-new/` | plans that are agreed or wait for a yes, `<number>-<words>.md` | when the next work is chosen |
| `steps-done/` | what was done, the commit, the proof | when an old place is touched again |
| `backlog.md` | what is promised, or built by half | before something is called finished |
| `cancelled.md` | what was dropped, by whose word, and what came instead | before something that “seems missing” is built |
| `anti-patterns.md` | dead ends that were already paid for: the sign, the cause, the cure | before a build, and when something fails |
| `glossary.md` | one meaning for a word | before acting on a word that can be read in two ways |
| `reports/` | one failure or one finished capability, explained | when it comes back |
| `proofs/` | how a part of the instruction or a skill was tried live, and what it showed | before that part is changed |
| `owner-decisions-on-skill-changes.md` | what a review proposed and what the person answered | before every review |

A file that is not in this table is a defect: `npm run check:dev-docs` fails. The numbers of the steps are this element's own and begin with 1.
