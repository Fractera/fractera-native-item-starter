import { Fragment } from "react"
import { compareOf, exchangeOf, fanOf, hintOf, roadOf, versionsOf, type Change, type Tone } from "@/lib/site/drawings.mjs"
import { blockOf } from "@/lib/site/pages.mjs"
import { cn } from "@/lib/utils"

// The drawings of the guide (`lib/site/drawings.mjs` says how each is written). One set of colours for all of them: blue asks, amber works,
// green comes back, grey is written down, red is a refusal. They are text, so they are sharp on any screen and an agent can read them.
const FILL: Record<Tone, string> = { asks: "bg-tone-reach", works: "bg-tone-access", back: "bg-tone-data", written: "bg-tone-code", refused: "bg-destructive" }
const INK: Record<Tone, string> = { asks: "text-tone-reach", works: "text-tone-access", back: "text-tone-data", written: "text-tone-code", refused: "text-destructive" }

/** The parts of an address, each with its own meaning: who asks is blue, the group amber, the tool green, the fixed words grey. */
function Address({ parts }: { parts: string[] }) {
  const who = parts.indexOf("callers") + 1, group = parts.indexOf("tools") + 1
  const look = (i: number) => {
    if (who > 0 && i === who) return "bg-tone-reach/12 text-tone-reach"
    if (group > 0 && i === group) return "bg-tone-access/14 text-tone-access"
    if (group > 0 && i === group + 1) return "bg-tone-data/14 text-tone-data"
    return "bg-muted text-muted-foreground"
  }
  return (
    <span translate="no" className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[0.8125rem] leading-6 font-semibold">
      {parts.map((p, i) => <span key={i} className={cn("rounded-md px-2", look(i))}>{p}</span>)}
    </span>
  )
}

export function RoadDrawing({ text }: { text: string }) {
  return (
    <ol data-block={`road${blockOf(text)}`} className="my-7">
      {roadOf(text).map((s, i) => (
        <li data-block={`step${blockOf(s.title)}`} key={i} className="relative grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3.5 pb-3.5 last:pb-0 sm:gap-x-5 [&:not(:last-child)]:before:absolute [&:not(:last-child)]:before:top-9 [&:not(:last-child)]:before:bottom-0 [&:not(:last-child)]:before:left-[1.0625rem] [&:not(:last-child)]:before:w-0.5 [&:not(:last-child)]:before:bg-input">
          <span className={cn("grid size-9 place-items-center rounded-full font-sans text-base font-semibold text-primary-foreground tabular-nums", FILL[s.tone])}>{i + 1}</span>
          <div data-block="uxuia" className="rounded-xl border bg-card px-4 py-3 sm:px-5">
            <p data-block="oelab" className="text-[1.0625rem] leading-snug font-semibold sm:text-lg">{s.title}</p>
            {s.words && <p data-block="m2yel" className="mt-1 text-[1rem] leading-normal text-foreground/85">{s.words}</p>}
            {s.address.length > 0 && <Address parts={s.address} />}
          </div>
        </li>
      ))}
    </ol>
  )
}

/** What was asked and what came back, one under the other: the lines of an answer are long, and a phone is narrow. */
export function ExchangeDrawing({ text }: { text: string }) {
  return (
    <div data-block={`exchange${blockOf(text)}`} className="my-7 grid gap-2.5">
      {exchangeOf(text).map((p, i) => (
        <figure data-block={`part${blockOf(p.title)}`} key={i} className="overflow-hidden rounded-xl border bg-card">
          <figcaption data-block="osnjf" className="flex items-center gap-2.5 border-b px-4 py-2.5 font-sans text-[0.9375rem] leading-snug font-semibold sm:px-5">
            <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", FILL[p.tone])} />{p.title}
          </figcaption>
          {p.line && <p data-block="amdoq" translate="no" className={cn("px-4 pt-3 font-mono text-[0.84375rem] leading-relaxed font-semibold [overflow-wrap:anywhere] sm:px-5", !p.body && "pb-3", INK[p.tone])}>{p.line}</p>}
          {p.body && <pre data-block="eyfbi" translate="no" tabIndex={0} className="overflow-x-auto px-4 pt-1.5 pb-3.5 font-mono text-[0.84375rem] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] sm:px-5">{p.body}</pre>}
        </figure>
      ))}
    </div>
  )
}

/** Lines between two columns: each name of one side runs to each name of the other. They are drawn in a square and stretched. */
function Lines({ from, to, ink = "text-input" }: { from: number; to: number; ink?: string }) {
  const y = (i: number, n: number) => ((i + 0.5) / n) * 100
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("h-full w-full", ink)}>
      {Array.from({ length: from }, (_, a) => Array.from({ length: to }, (_, b) => (
        <path key={`${a}-${b}`} d={`M0 ${y(a, from)} C 55 ${y(a, from)}, 45 ${y(b, to)}, 100 ${y(b, to)}`} fill="none" stroke="currentColor" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      )))}
    </svg>
  )
}

const SIDES = {
  left: "border-tone-reach/45 bg-background text-tone-reach",
  hub: "border-transparent bg-tone-access text-primary-foreground",
  right: "border-tone-data/45 bg-background text-tone-data",
}

export function FanDrawing({ text }: { text: string }) {
  const { columns, note } = fanOf(text), hub = columns.length === 3
  return (
    <figure data-block={`fan${blockOf(text)}`} className="my-7 rounded-xl border bg-card px-3 py-5 sm:px-6 sm:py-7">
      <div data-block="hddzb" className={cn("grid items-stretch", hub ? "grid-cols-[minmax(0,1.15fr)_1.25rem_minmax(0,0.85fr)_1.25rem_minmax(0,1.15fr)] sm:grid-cols-[minmax(0,1fr)_4rem_minmax(0,1fr)_4rem_minmax(0,1fr)]" : "grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_7rem_minmax(0,1fr)]")}>
        {columns.map((names, c) => [
          c > 0 && <Lines key={`lines-${c}`} from={columns[c - 1].length} to={names.length} />,
          <ul data-block="alcci" key={c} className="flex flex-col justify-around gap-2.5">
            {names.map((n) => (
              <li data-block="cv57g" key={n} className={cn("grid min-h-12 flex-1 place-items-center rounded-lg border px-1 py-2 text-center font-sans text-[0.78125rem] leading-tight font-semibold sm:max-h-20 sm:px-3 sm:text-[0.9375rem]", c === 0 ? SIDES.left : hub && c === 1 ? SIDES.hub : SIDES.right)}>{n}</li>
            ))}
          </ul>,
        ])}
      </div>
      {note && <figcaption data-block="kr6r0" className="mt-4 text-center text-[length:var(--fs-small)] leading-snug text-muted-foreground">{note}</figcaption>}
    </figure>
  )
}

/** The same apps and services twice: the lines a person has to connect are the drawing, and their number is counted from it. */
export function CompareDrawing({ text }: { text: string }) {
  const { sides, note } = compareOf(text)
  return (
    <figure data-block={`compare${blockOf(text)}`} className="rounded-xl border bg-card px-4 py-5 sm:px-6 sm:py-7">
      <div data-block="cmp01" className="grid gap-x-10 gap-y-9 md:grid-cols-2">
        {sides.map((s) => {
          const hub = s.columns.length === 3
          return (
            <div data-block={`side${blockOf(s.title)}`} key={s.title} className="flex flex-col">
              <p data-block="cmp02" className="font-sans text-[1.0625rem] leading-snug font-semibold">{s.title}</p>
              <div data-block="cmp03" className={cn("mt-4 grid grow items-stretch", hub ? "grid-cols-[minmax(0,1fr)_1.5rem_minmax(0,0.85fr)_1.5rem_minmax(0,1fr)]" : "grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)]")}>
                {s.columns.map((names, c) => [
                  c > 0 && <Lines key={`lines-${c}`} from={s.columns[c - 1].length} to={names.length} ink={!hub ? "text-destructive" : c === 1 ? "text-tone-reach" : "text-tone-data"} />,
                  <ul data-block="cmp04" key={c} className="flex flex-col justify-around gap-2.5">
                    {names.map((n) => (
                      <li data-block="cmp05" key={n} className={cn("grid min-h-14 place-items-center rounded-lg border px-1 py-2 text-center font-sans text-[0.8125rem] leading-tight font-semibold", c === 0 ? SIDES.left : hub && c === 1 ? cn(SIDES.hub, "flex-1") : SIDES.right)}>{n}</li>
                    ))}
                  </ul>,
                ])}
              </div>
              <p data-block="cmp06" className="mt-4 flex items-baseline gap-2.5 font-sans text-[0.9375rem] leading-snug">
                <span className={cn("text-3xl leading-none font-semibold tabular-nums", hub ? "text-tone-data" : "text-destructive")}>{s.count}</span> connections to services
              </p>
            </div>
          )
        })}
      </div>
      {note && <figcaption data-block="cmp07" className="mt-6 border-t pt-4 text-[length:var(--fs-small)] leading-normal text-muted-foreground">{note}</figcaption>}
    </figure>
  )
}

/** A place that is still empty says what belongs in it. The dashed frame is the sign: nothing on this site but an empty place has one. */
export function HintDrawing({ text }: { text: string }) {
  return (
    <div data-block={`hint${blockOf(text)}`} className="my-5 grid gap-3 rounded-xl border border-dashed border-input px-4 py-4 sm:px-5">
      {hintOf(text).map((h) => (
        <p data-block={`hint${blockOf(h.title)}line`} key={h.title} className="text-[1rem] leading-normal">
          <span className="block font-sans text-[0.9375rem] font-semibold">{h.title}</span>{h.words}
        </p>
      ))}
    </div>
  )
}

const KINDS: Change["kind"][] = ["Added", "Changed", "Removed"]
const CHANGED: Record<Change["kind"], string> = { Added: "text-tone-data", Changed: "text-tone-access", Removed: "text-destructive" }

/** What changed from version to version: the number leads, then what was added, what was changed and what was removed. */
export function VersionsDrawing({ text }: { text: string }) {
  return (
    <ol data-block={`versions${blockOf(text)}`} className="my-6 rounded-xl border bg-card px-4 sm:px-5">
      {versionsOf(text).map((v) => (
        <li data-block={`version${blockOf(v.number)}`} key={v.number} className="border-b py-4 last:border-b-0">
          <p data-block="vr2hd" className="flex flex-wrap items-baseline gap-x-3 font-sans">
            <span className="text-lg font-semibold tabular-nums">{v.number}</span><span className="text-sm text-muted-foreground">{v.day}</span>
          </p>
          <p data-block="vr3tt" className="mt-0.5 text-[1rem] leading-normal">{v.title}</p>
          {v.changes.length > 0 && (
            <dl data-block="vr4ch" className="mt-3 grid gap-x-4 gap-y-1 text-[0.9375rem] leading-6 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-y-3">
              {KINDS.map((kind) => [kind, v.changes.filter((c) => c.kind === kind)] as const).filter(([, l]) => l.length > 0).map(([kind, l]) => (
                <Fragment key={kind}>
                  <dt data-block={`kind${blockOf(kind)}`} className={cn("mt-2 font-sans font-semibold first:mt-0 sm:mt-0", CHANGED[kind])}>{kind}</dt>
                  <dd data-block={`said${blockOf(kind)}`}>
                    <ul data-block={`changes${blockOf(kind)}`} className="grid gap-2">
                      {l.map((c, i) => (
                        <li data-block={`change${blockOf(`${c.what} ${c.words}`)}`} key={i}>
                          {c.what && <span translate="no" className="block font-mono text-[0.84375rem] font-medium [overflow-wrap:anywhere]">{c.what}</span>}{c.words}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </Fragment>
              ))}
            </dl>
          )}
        </li>
      ))}
    </ol>
  )
}
