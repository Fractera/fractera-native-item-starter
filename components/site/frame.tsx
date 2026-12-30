import Link from "next/link"
import { Menu } from "lucide-react"
import { CookieSettings } from "@/components/site/consent.client"
import { Eyebrow } from "@/components/ui/typography"
import { chapters, isLegal, type SitePage } from "@/lib/site/pages.mjs"
import { pathOf } from "@/lib/site/meta"
import type { SiteFrame } from "@/lib/site/site"
import { cn } from "@/lib/utils"

const LINE = 5
/** The chapters that fit the line of the head: the element's own when it has them, else those of the starter; the service one is last. */
function line(pages: SitePage[]): SitePage[] {
  const all = chapters(pages).map((c) => c.page), service = all.filter((p) => p.path === "/under-the-hood"), rest = all.filter((p) => !service.includes(p))
  const own = rest.filter((p) => p.own)
  return [...(own.length ? own : rest).slice(0, LINE), ...service]
}

export function SiteHead({ page, pages, frame }: { page: SitePage; pages: SitePage[]; frame: SiteFrame }) {
  const here = (p: SitePage) => (page.path === p.path || page.path.startsWith(`${p.path}/`) ? "page" : undefined)
  return (
    <header data-block="eq5zq" className="sticky top-0 z-30 border-b border-sidebar-border bg-sidebar font-sans text-[0.9375rem] leading-snug text-sidebar-foreground">
      <div data-block="y555z" className="mx-auto flex h-14 max-w-7xl items-center gap-7 px-5 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-h-11 min-w-0 items-center gap-2.5 font-semibold">
          <img src={frame.logo} alt="" width={26} height={26} className="size-6.5 shrink-0 rounded-md" />
          <span className="truncate">{frame.guide}</span>
        </Link>
        <nav data-block="k35l1" aria-label="Chapters" className="hidden gap-6 lg:flex">
          {line(pages).map((p) => (
            <Link key={p.path} href={p.path} aria-current={here(p)} className="flex min-h-11 items-center opacity-80 underline-offset-8 hover:opacity-100 aria-[current=page]:underline aria-[current=page]:opacity-100">{p.name}</Link>
          ))}
        </nav>
        {/* The key closes the menu when another page opens: the head is the same piece of the screen for all of them. */}
        <details key={page.path} className="ms-auto"> {/* @no-js the menu opens without a script, and a crawler reads every link of the site */}
          <summary className="-me-2 flex min-h-11 cursor-pointer list-none items-center gap-2 px-2 [&::-webkit-details-marker]:hidden">
            All pages <Menu className="size-4.5" aria-hidden />
          </summary>
          <nav data-block="rcvbl" aria-label="All pages" className="absolute inset-x-0 top-full max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-b bg-card text-foreground shadow-lg">
            <div data-block="az50f" className="mx-auto grid max-w-7xl gap-x-8 gap-y-7 px-5 py-7 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
              {chapters(pages).map((c) => (
                <div data-block="q4mal" key={c.page.path}>
                  <Link href={c.page.path} className="flex min-h-11 items-center border-b font-semibold hover:underline">{c.page.name}</Link>
                  <ul data-block="ik01t" className="pt-1.5">
                    {c.pages.map((p) => <li data-block="qur1n" key={p.path}><Link href={p.path} className="flex min-h-10 items-center text-muted-foreground hover:text-foreground hover:underline">{p.name}</Link></li>)}
                  </ul>
                </div>
              ))}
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
    <footer data-block="vwk43" className="bg-sidebar font-sans text-[0.9375rem] leading-snug text-sidebar-foreground">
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
