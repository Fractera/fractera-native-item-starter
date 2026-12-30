import Link from "next/link"
import { Eyebrow } from "@/components/ui/typography"
import type { SitePage } from "@/lib/site/pages.mjs"
import { cn } from "@/lib/utils"

// THE SIGN OF THIS GUIDE. Every request to a native element goes the same six steps, and a page says at its top which of them it is about.
// The colours are those of the drawings: blue is who asks, amber is what works, green is what comes back, grey is what is written down.
export const ROAD = [
  { name: "an app asks", fill: "bg-tone-reach" },
  { name: "the key is checked", fill: "bg-tone-reach" },
  { name: "the tool is found", fill: "bg-tone-reach" },
  { name: "the engine works", fill: "bg-tone-access" },
  { name: "the answer goes back", fill: "bg-tone-data" },
  { name: "one line is written", fill: "bg-tone-code" },
] as const

function said(steps: number[]): string {
  if (steps.length === ROAD.length) return "The whole road of a request, six steps"
  if (steps.length === 1) return `Step ${steps[0]} of ${ROAD.length}: ${ROAD[steps[0] - 1].name}`
  return `Steps ${steps.slice(0, -1).join(", ")} and ${steps.at(-1)} of ${ROAD.length}`
}

/** The page that speaks of one step alone comes before the one that speaks of many. */
const pageOf = (step: number, pages: SitePage[]) =>
  pages.filter((p) => p.road.includes(step)).sort((a, b) => a.road.length - b.road.length)[0]

export function Road({ page, pages }: { page: SitePage; pages: SitePage[] }) {
  if (!page.road.length) return null
  return (
    <nav data-block="jdnfx" aria-label="The road of one request" className="mt-6 mb-7">
      <ol data-block="oxk4z" className="flex max-w-sm items-center">
        {ROAD.map((step, i) => {
          const here = page.road.includes(i + 1), to = pageOf(i + 1, pages)
          const dot = (
            <span className={cn("grid size-7 place-items-center rounded-full border font-sans text-[0.8125rem] font-semibold tabular-nums", here ? cn("border-transparent text-primary-foreground", step.fill) : "bg-card text-muted-foreground")}>
              {i + 1}
            </span>
          )
          return (
            <li data-block="qeqz4" key={step.name} aria-current={here ? "step" : undefined} className="flex flex-1 items-center after:h-px after:flex-1 after:bg-border last:flex-none last:after:hidden">
              {to && to !== page ? <Link href={to.path} aria-label={`Step ${i + 1}: ${step.name}`} className="-m-2 grid size-11 place-items-center rounded-full">{dot}</Link> : dot}
            </li>
          )
        })}
      </ol>
      <Eyebrow data-block="d675q" className="mt-2.5">{said(page.road)}</Eyebrow>
    </nav>
  )
}
