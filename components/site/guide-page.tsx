import Link from "next/link"
import { SiteFoot, SiteHead } from "@/components/site/frame"
import { GitHubMark } from "@/components/site/github-mark"
import { Markdown } from "@/components/site/markdown"
import { Picture } from "@/components/site/picture"
import { Road } from "@/components/site/road"
import { buttonVariants } from "@/components/ui/button"
import { Eyebrow, H1, H2, H3, Lead, P, Small } from "@/components/ui/typography"
import { getAppConfig } from "@/config/app-config"
import { article, breadcrumbs, organization, questions, software, website } from "@/lib/jsonld"
import { pathOf, siteUrl } from "@/lib/site/meta"
import { blockOf, crumbs, headingsOf, isLegal, pageAt, partsOf, questionsOf, type SitePage } from "@/lib/site/pages.mjs"
import { sitePages, siteFrame, type SiteFrame } from "@/lib/site/site"
import { cn } from "@/lib/utils"

// The day of the last change is written in the file of the page, so it is the same day for every reader.
const day = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) // @node — a date written in a file

function Buttons({ frame, night = false }: { frame: SiteFrame; night?: boolean }) {
  const size = "h-12 rounded-[10px] px-5 font-sans text-base"
  return (
    <div data-block="i5xnc" className="mt-6 flex flex-wrap gap-3">
      <a href={frame.install.href} className={cn(buttonVariants(), size)}>{frame.install.text}</a>
      {frame.repository && (
        <a href={frame.repository} className={cn(buttonVariants({ variant: "outline" }), size, night && "border-sidebar-border bg-transparent text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground")}>
          <GitHubMark className="size-5" /> Open the repository
        </a>
      )}
    </div>
  )
}

/** The two loud places of the guide stand on the night of the head: what this is, on the home, and what to do, on every page. */
function Night({ id, title, text, frame }: { id: string; title: string; text: string; frame?: SiteFrame }) {
  return (
    <section data-block={id} aria-labelledby={id} className="mt-9 rounded-2xl bg-sidebar px-5 py-6 text-sidebar-foreground sm:px-7 sm:py-7">
      <H2 data-block={`${id}title`} id={id} className="text-sidebar-primary">{title}</H2>
      <P data-block={`${id}text`} className="mt-3">{text}</P>
      {frame && <Buttons frame={frame} night />}
    </section>
  )
}

function Contents({ main }: { main: string }) {
  const steps = headingsOf(main).filter((h) => h.level === 2)
  if (steps.length < 2) return null
  return (
    <nav data-block="h8smh" aria-label="On this page" className="mt-10 border-b pb-7">
      <Eyebrow data-block="bi8yf">On this page</Eyebrow>
      <ol data-block="iff1b" className="mt-1.5">
        {steps.map((h, i) => (
          <li data-block={`contents${blockOf(h.id)}`} key={h.id}>
            <a href={`#${h.id}`} className="flex min-h-10 items-baseline gap-3 py-1.5 leading-snug hover:underline">
              <span className="font-mono text-[0.8125rem] text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>{h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** The next page and the page before it in the order of the menu, when the page itself names nothing. */
function after(page: SitePage, pages: SitePage[]): SitePage[] {
  if (page.next.length) return page.next.map((path) => pageAt(path, pages)).filter((p): p is SitePage => p !== null)
  const line = pages.filter((p) => !isLegal(p)), at = line.indexOf(page)
  return [line[at + 1], line[at - 1]].filter((p): p is SitePage => Boolean(p) && p.path !== "/")
}

function facts(page: SitePage, pages: SitePage[], frame: SiteFrame): object[] {
  const site = siteUrl()
  if (!site) return []
  const url = `${site}${page.path === "/" ? "/" : page.path}`, asked = questionsOf(page.body)
  const image = `${site}${pathOf(page, "snippet.png")}`
  const way = [{ name: frame.guide, url: `${site}/` }, ...crumbs(page, pages).map((p) => ({ name: p.name, url: `${site}${p.path}` })), { name: page.name, url }]
  return [
    ...(page.path === "/"
      ? [website({ site, name: frame.guide, about: page.answer }), software({ site, name: frame.name, about: page.answer, code: frame.repository, image }), organization(getAppConfig(), frame.name, page.answer, frame.sameAs)]
      : [article({ site, siteName: frame.guide, url, heading: page.heading, answer: page.answer, changed: page.changed, image }), breadcrumbs(way)]),
    ...(asked.length ? [questions(asked)] : []),
  ]
}

/** One page of the guide, from the top to the bottom. The parts and their order are the same everywhere. */
export function GuidePage({ page, prototype }: { page: SitePage; prototype?: string }) {
  const pages = sitePages(), frame = siteFrame(), home = page.path === "/", legal = isLegal(page)
  const { main, short } = partsOf(page.body), asked = questionsOf(page.body), way = crumbs(page, pages), next = legal ? [] : after(page, pages)
  return (
    <div data-block="rht6t" data-page={page.path} data-file={page.file} data-prototype={prototype}>
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-40 focus:bg-card focus:p-3">Go to the text</a>
      <SiteHead page={page} pages={pages} frame={frame} />
      <main data-block="ahjt2" id="content" className="mx-auto w-full max-w-(--app-w) px-5 pt-7 pb-20 sm:px-6 md:pt-12">
        <article data-block="n1ee7">
          {!home && (
            <nav data-block="s5o0u" aria-label="Breadcrumb" className="font-sans text-sm text-muted-foreground">
              <Link href="/" className="hover:underline">Guide</Link>
              {way.map((p) => <span key={p.path}> / <Link href={p.path} className="hover:underline">{p.name}</Link></span>)}
              <span aria-current="page"> / {page.name}</span>
            </nav>
          )}
          <Road page={page} pages={pages} />
          <H1 data-block="rk9xe" className={page.road.length ? "" : "mt-6"}>{page.heading}</H1>
          {home && <P data-block="e6lfr" className="mt-3 text-muted-foreground">Step-by-step guide</P>}
          {page.answer && <Lead data-block="w5uy9" className="mt-5">{page.answer}</Lead>}
          {page.changed && <Small data-block="q4qd5" className="mt-4 font-sans">Updated <time dateTime={page.changed}>{day(page.changed)}</time></Small>}
          {!legal && <Buttons frame={frame} />}
          {home && <Night id="starter" title={frame.starter.title} text={frame.starter.text} />}
          {page.picture && <figure data-block="l6bey" className="mt-9"><Picture name={page.picture.file} alt={page.picture.alt} first /></figure>}
          <Contents main={main} />
          <div data-block="mp5r0" className="mt-10"><Markdown text={main} /></div>
          {short && (
            <section data-block="p39vl" aria-labelledby="in-short" className="mt-14 rounded-2xl border bg-card px-5 py-6 sm:px-7">
              <H2 data-block="a59hj" id="in-short" className="mb-3">In short</H2>
              <Markdown text={short} />
            </section>
          )}
          {!legal && <Night id="action" title={frame.action.title} text={frame.action.text} frame={frame} />}
          {asked.length > 0 && (
            <section data-block="aebjc" aria-labelledby="questions" className="mt-14">
              <H2 data-block="q13xz" id="questions" className="mb-2">Questions</H2>
              {asked.map((q) => (
                <div data-block={`question${blockOf(q.question)}`} key={q.question} className="border-b py-5 last:border-b-0">
                  <H3 data-block={blockOf(q.question)} className="mb-1.5">{q.question}</H3>
                  <Markdown text={q.text} />
                </div>
              ))}
            </section>
          )}
          {next.length > 0 && (
            <nav data-block="k5xee" aria-labelledby="next" className="mt-12">
              <H2 data-block="g7hq1" id="next" className="mb-3">Read next</H2>
              {next.map((p) => (
                <Link key={p.path} href={p.path} className="group block border-t py-4">
                  <span className="font-semibold text-tone-reach group-hover:underline">{p.name}</span>
                  <span className="mt-0.5 block text-[length:var(--fs-small)] leading-normal text-muted-foreground">{p.answer}</span>
                </Link>
              ))}
            </nav>
          )}
        </article>
      </main>
      <SiteFoot page={page} pages={pages} frame={frame} />
      {facts(page, pages, frame).map((f, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(f).replace(/</g, "\\u003c") }} />)}
    </div>
  )
}
