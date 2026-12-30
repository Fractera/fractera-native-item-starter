---
name: schedule-cron-automations-calendar-reminders-recurring-and-one-time-tasks
description: >
  Work skill. Your own calendar sets, pauses and runs the timed work of your job, once or repeating, by the right person's clock. Load
  it when your job needs a time, when your alarm fires, or when someone asks you to remind or to schedule.
---

# Your clock

**Process: working**

An entry is data, never code. To add or change one needs no commit and no rebuild.

## Whose job it is

- Yours: a time your own job needs, like a copy at night or a check. Put the entry yourself, without asking. A time the core's main agent gives with a task is yours too.
- A person's reminder («напомни завтра в 9», «каждое утро присылай») is not yours, unless `own/INSTRUCTION.md` says so. Run `npm run tell-core -- "<their words>"`. Tell them in one line that the node keeps the reminder. Put nothing in your calendar.
- An app's matter that waits for its hour: its own clock asks you when the hour comes.

## The calendar

Every change goes through `npm run calendar`: `add`, `pause <id>`, `resume <id>`, `cancel <id>`, `repeats off|on`, `list`. It checks the event and the times and stamps `saidAt`, the moment of the change. Never edit the schedule file by hand: a wrong `saidAt` shows an entry as missed before it exists.

An entry holds:
- `id`: short, unique, never used again.
- `event`: one of three.
  - `agent-task` wakes you with the entry's words. It costs a session, so use it only for work that needs you.
  - `node-notice` puts `message` into the node's main chat. No model, no agent wakes.
  - `telegram-message`: your Telegram bot sends `message` as written.
- `name`, `message`.
- `time`: `HH:MM`, 24 hours. `tz`: the zone.
- `repeat`: `once`, `daily`, `weekdays` (Monday to Friday), `weekly`, `monthly`, `yearly`.
- `start`: `YYYY-MM-DD`. A `once` entry runs on this day. A `weekly`, `monthly` or `yearly` entry takes its day from it. `until`: the last day, if wanted.
- `enabled: false` means paused. `repeats off` stops all repeating entries, and `once` entries still run.

After a change on someone's word, answer in one line with the date in words and the time.

## Whose hour it is

The server may be many hours away from the person. The node gives you their clock: the architect's, until the person of your own bot has another.
- A dated hour («tomorrow at 14:00») rings at that hour of the place where it was said.
- «In two hours» is `--in 2h`. Never work out the hour yourself.
- A repeating entry goes by the clock they live by today.
- The hour of another place: `--of "Лондон" --tz Europe/London`.
- A job of the machine at its own quiet hour takes the machine's zone by name.

`list` shows their clock of today. In brackets it names an hour that was said by another clock. On «nobody has told this element whose clock it is», ask which city they live in and name its zone, like `--tz Asia/Vladivostok`. Never use the machine's hour instead.

## The switch

The field `automation.cron` in `OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json` turns all entries on or off. The architect switches it on the calendar page of this element in the core, or you do on their word. Change only this field: no commit, no rebuild. A change of the switch or of an entry works within a minute.

## When your alarm fires

Your input opens with «Your alarm fired — the calendar entry «…»» and the entry's words.
1. Do the work the entry names, and nothing more.
2. Words the architect must hear now: `npm run tell-core -- --alarm "<the words, in their language>"`.
3. Never use another agent's bot or door, and never wake a neighbour for it.
4. Finish as usual. A `once` entry stays as done. Do not delete it.

## Proof and limits

- Never send a test message or run an event to prove an entry: its reader takes it as real. Check `start`, `time`, `repeat` and `tz` with `list`.
- Every run gets a line in the run log, with `ok` and `detail`.
- A run is skipped while the computer is off or the element is stopped. It is not made up later, and the calendar shows «skipped».
- With too little free memory no agent wakes, and the calendar shows the error.
- People cannot edit the calendar with the mouse. Changes go through you.
- A new kind of event is code outside `own/`. Do not build it here: `npm run tell-core -- "<what is needed and why>"`.
