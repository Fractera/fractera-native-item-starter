import Link from "next/link"
import { ChevronDown, Menu } from "lucide-react"
import { CookieSettings } from "@/components/site/consent.client"
import { SiteMenu, type MenuChapter } from "@/components/site/menu.client"
import { Eyebrow } from "@/components/ui/typography"
import { chapters, isLegal, type SitePage } from "@/lib/site/pages.mjs"
import { pathOf } from "@/lib/site/meta"
import { HOOD, sectionAt } from "@/lib/site/sections.mjs"
import type { SiteFrame } from "@/lib/site/site"
import { cn } from "@/lib/utils"

const LINE = 5
/** The chapters that fit the line of the head, in their order: the six sections of `sections.mjs` have their place first, the element's other chapters take what is left. */
function line(pages: SitePage[]): SitePage[] {
  const all = chapters(pages).map((c) => c.page).filter((p) => p.path !== HOOD), sections = all.filter((p) => sectionAt(p.path))
  const shown = [...sections, ...all.filter((p) => !sections.includes(p))].slice(0, LINE)
  return [...all.filter((p) => shown.includes(p)), ...pages.filter((p) => p.path === HOOD)]
}

const ROW = "flex min-h-13 items-center justify-between gap-3 text-[1.0625rem] font-semibold"
/** A page that stands alone in the list of all pages: the home, or a chapter with nothing inside it. */
function Alone({ page, path }: { page: { path: string; name: string }; path: string }) {
  return <Link href={page.path} aria-current={path === page.path ? "page" : undefined} className={cn(ROW, "border-b underline-offset-8 last:border-b-0 hover:underline aria-[current=page]:underline")}>{page.name}</Link>
}

/** One chapter of the list of all pages: it opens by a press, the one the reader is in stands open. */
function Chapter({ chapter, path }: { chapter: MenuChapter; path: string }) {
  return (
    <details name="chapters" open={chapter.here} className="group border-b last:border-b-0"> {/* @no-js a chapter opens without a script */}
      <summary className={cn(ROW, "cursor-pointer list-none [&::-webkit-details-marker]:hidden")}>
        {chapter.name} <ChevronDown className="size-4.5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <ul data-block="ik01t" className="grid gap-0.5 pb-3">
        {[chapter, ...chapter.pages].map((p, i) => (
          <li data-block="qur1n" key={p.path}>
            <Link href={p.path} aria-current={path === p.path ? "page" : undefined} className={cn("block rounded-md px-3 py-2.5 hover:bg-accent hover:text-accent-foreground aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground", i === 0 && "bg-muted")}>
              <span className="block font-medium">{p.name}</span>
              <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{p.heading}</span>
            </Link>
          </li>
        ))}
      </ul>
    </details>
  )
}

const short = (p: SitePage) => ({ path: p.path, name: p.name, heading: p.heading })

export function SiteHead({ page, pages, frame }: { page: SitePage; pages: SitePage[]; frame: SiteFrame }) {
  const all = chapters(pages).map((c): MenuChapter => ({ ...short(c.page), answer: c.page.answer, here: page.path === c.page.path || page.path.startsWith(`${c.page.path}/`), pages: c.pages.map(short) }))
  const home = pages.find((p) => p.path === "/")
  const shown = line(pages).flatMap((p) => all.filter((c) => c.path === p.path))
  return (
    <header data-block="eq5zq" data-part="menu" className="sticky top-0 z-30 border-b border-sidebar-border bg-sidebar font-sans text-[0.9375rem] leading-snug text-sidebar-foreground">
      <div data-block="y555z" className="mx-auto flex h-14 max-w-7xl items-center gap-5 px-5 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-h-11 min-w-0 items-center gap-2.5 font-semibold">
          <img src={frame.logo} alt="" width={26} height={26} className="size-6.5 shrink-0 rounded-md" />
          <span className="truncate">{frame.guide}</span>
        </Link>
        <SiteMenu key={page.path} home={home ? short(home) : null} chapters={shown} path={page.path} />
        {/* The list of all pages: on a phone, without a script, and on a computer when the line above does not hold every chapter. The key closes it when another page opens. */}
        <details key={`all${page.path}`} className={cn("ms-auto", shown.length === all.length && "lg:hidden noscript:block!")}> {/* @no-js the menu opens without a script, and a crawler reads every link of the site */}
          <summary className="-me-2 flex min-h-11 cursor-pointer list-none items-center gap-2 px-2 whitespace-nowrap [&::-webkit-details-marker]:hidden">
            All pages <Menu className="size-4.5" aria-hidden />
          </summary>
          <nav data-block="rcvbl" aria-label="All pages" className="absolute inset-x-0 top-full max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-b bg-popover text-popover-foreground shadow-lg">
            <div data-block="az50f" className="mx-auto max-w-2xl px-5 py-2 sm:px-6">
              {home && <Alone page={home} path={page.path} />}
              {all.map((c) => (c.pages.length ? <Chapter key={c.path} chapter={c} path={page.path} /> : <Alone key={c.path} page={c} path={page.path} />))}
            </div>
          </nav>
        </details>
      </div>
    </header>
  )
}

function Row({ name, children, quiet }: { name: string; children: React.ReactNode; quiet?: boolean }) {
  return <nav data-block="fk0an" aria-label={name} className={cn("flex flex-wrap gap-x-7 [&_a]:inline-flex [&_a]:min-h-10 [&_a]:items-center [&_a:hover]:underline", quiet && "opacity-75")}>{children}</nav>
}

export function SiteFoot({ page, pages, frame }: { page: SitePage | null; pages: SitePage[]; frame: SiteFrame }) {
  return (
    <footer data-block="vwk43" data-part="foot" className="bg-sidebar font-sans text-[0.9375rem] leading-snug text-sidebar-foreground">
      <div data-block="w7d42" className="mx-auto max-w-7xl px-5 pt-10 pb-7 sm:px-6 lg:px-8">
        <Eyebrow data-block="k5xbk" className="pb-1 text-sidebar-foreground/65">For your agent</Eyebrow>
        <Row name="Texts for an agent">
          {page && <a href={pathOf(page, "index.md")}>This page as text</a>}
          <a href="/llms-full.txt">The whole guide as text</a>
          <a href="/answers.md">Short answers</a>
        </Row>
        {frame.own.length > 0 && (
          <>
            <Eyebrow data-block="m3r8w" className="pt-6 pb-1 text-sidebar-foreground/65">{frame.name}</Eyebrow>
            <Row name={`${frame.name} in the networks`}>{frame.own.map(([name, href]) => <a key={href} href={href} rel="me noopener">{name}</a>)}</Row>
          </>
        )}
        <Eyebrow data-block="dh3a5" className="pt-6 pb-1 text-sidebar-foreground/65">Fractera</Eyebrow>
        <Row name="Fractera">
          {frame.fractera.map(([name, href]) => <a key={href} href={href}>{name}</a>)}
          {frame.repository && <a href={frame.repository}>Code on GitHub</a>}
        </Row>
        <div data-block="tb0lp" className="mt-6 flex flex-wrap items-center justify-between gap-x-7 gap-y-1 border-t border-sidebar-border pt-4">
          <span>© {frame.name}</span>
          <Row name="Legal" quiet>
            {pages.filter(isLegal).map((p) => <Link key={p.path} href={p.path}>{p.name}</Link>)}
            {frame.analytics && <CookieSettings />}
          </Row>
        </div>
      </div>
      <FracteraMark />
    </footer>
  )
}

/** The mark of Fractera is the last line of every page. It is not moved, not changed and not taken away: the licence of the starter says so. */
export function FracteraMark() {
  return (
    <div data-block="cv1j8" className="flex h-[10px] items-center justify-center border-t border-border bg-background" data-project-footer-mark>
      <a href="https://github.com/Fractera/web4-node-starter-kit" target="_blank" rel="noopener" className="text-[8px] leading-[9px] font-medium tracking-wide text-foreground transition-colors hover:text-primary">
        Powered by Fractera
      </a>
    </div>
  )
}
