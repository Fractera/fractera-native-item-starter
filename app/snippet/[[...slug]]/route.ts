import { compareOf, fanOf } from "@/lib/site/drawings.mjs"
import { linkPicture } from "@/lib/site/link-picture.mjs"
import { pageAt, sitePictures, siteRoot, type SitePage } from "@/lib/site/pages.mjs"
import { siteFrame, sitePages } from "@/lib/site/site"

// `/<page>/snippet.png`, the picture of a link to the page (`next.config.ts` leads here).
export const dynamic = "force-static"
export const dynamicParams = true // `false` loses the page at the first redraw: lib/site/addresses.mjs
export const generateStaticParams = () => sitePages().map((p) => ({ slug: p.path.split("/").filter(Boolean) }))

/** Who meets whom, as the first such drawing of the page says it; of a comparison its second side, how it is with the element. */
function fanIn(page?: SitePage): string[][] {
  const [, kind, fence = ""] = /^```(fan|compare)\n([\s\S]*?)\n```$/m.exec(page?.body ?? "") ?? []
  return kind === "fan" ? fanOf(fence).columns : kind === "compare" ? (compareOf(fence).sides.at(-1)?.columns ?? []) : []
}

export async function GET(_: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const pages = sitePages(), page = pageAt(`/${((await params).slug ?? []).join("/")}`, pages)
  if (!page) return new Response("There is no such page", { status: 404 })
  const frame = siteFrame(), own = fanIn(page)
  const png = await linkPicture({
    heading: page.heading, answer: page.answer, name: frame.guide, logo: frame.mark, open: frame.repository ? frame.link.open : undefined,
    button: frame.install.text, more: frame.link.more, ticks: frame.ticks,
    road: page.path === "/" ? [] : page.road, fan: own.length ? own : fanIn(pageAt("/", pages) ?? undefined), cover: page.cover ? sitePictures().get(page.cover.file) : null, root: siteRoot(),
  })
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=300, stale-while-revalidate=86400" } })
}
