import "server-only"
import { compareOf, fanOf } from "@/lib/site/drawings.mjs"
import { linkMark } from "@/lib/site/link-mark.mjs"
import { pathOf } from "@/lib/site/meta"
import { pageAt, sitePictures, siteRoot, type SitePage } from "@/lib/site/pages.mjs"
import { siteFrame, sitePages } from "@/lib/site/site"

/** Who meets whom, as the first such drawing of the page says it; of a comparison its second side, how it is with the element. */
function fanIn(page?: SitePage): string[][] {
  const [, kind, fence = ""] = /^```(fan|compare)\n([\s\S]*?)\n```$/m.exec(page?.body ?? "") ?? []
  return kind === "fan" ? fanOf(fence).columns : kind === "compare" ? (compareOf(fence).sides.at(-1)?.columns ?? []) : []
}

/** What the picture of a link to this page is made of (`link-picture.mjs`). */
export function linkOf(page: SitePage) {
  const frame = siteFrame(), own = fanIn(page)
  return {
    heading: page.heading, answer: page.answer, name: frame.guide, logo: frame.mark, open: frame.repository ? frame.link.open : undefined,
    button: frame.install.text, more: frame.link.more, ticks: frame.ticks,
    road: page.path === "/" ? [] : page.road, fan: own.length ? own : fanIn(pageAt("/", sitePages()) ?? undefined),
    cover: page.cover ? (sitePictures().get(page.cover.file) ?? null) : null, root: siteRoot(),
  }
}

/** The address of that picture, with its mark. The one address every search attribute of the page names. */
export const snippetOf = (page: SitePage): string => `${pathOf(page, "snippet.png")}?v=${linkMark(linkOf(page), siteRoot())}`
