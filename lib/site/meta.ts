import "server-only"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import type { Metadata } from "next"
import { getAppConfig } from "@/config/app-config"
import { constructMetadata } from "@/lib/construct-metadata"
import { elementRoot } from "@/lib/element-root"
import { siteRoot, starterSite, type SitePage } from "@/lib/site/pages.mjs"

export type Passport = { id: string; name: string; shortDescription: string; longDescription: string; repository?: string }

/** What the element says of itself in its passport. */
export function passport(): Passport {
  const p = JSON.parse(readFileSync(join(elementRoot(), "OWN-SERVICE-PROPS", "OWN-SERVICE-PROPS.json"), "utf8")) as Partial<Passport>
  return { id: p.id ?? "", name: p.name ?? "", shortDescription: p.shortDescription ?? "", longDescription: p.longDescription ?? "", repository: p.repository }
}

/** The site of the starter itself, not of an element born of it (`starterSite`). */
export const isStarter = (): boolean => starterSite(siteRoot(), passport().id)

/** The public address of this site without a slash at its end; empty while the element has none. */
export const siteUrl = (): string => (getAppConfig().url ?? "").replace(/\/+$/, "")

/**
 * May a search engine keep this page. The pages that come with every native element are open on the starter's own site alone: in a
 * hundred elements the same words would stand a hundred times. An element's own pages are open, but for one that says `search: no`.
 */
export const isIndexed = (page: SitePage): boolean => !page.closed && (page.own || isStarter())

export const pathOf = (page: SitePage, tail: string): string => `${page.path === "/" ? "" : page.path}/${tail}`

/** `image` is the address of the picture of its link, with the mark (`snippetOf`). */
export function pageMetadata(page: SitePage, image: string): Metadata {
  const meta = constructMetadata({
    title: page.title, description: page.answer, pathname: page.path, image, noIndex: !isIndexed(page),
  })
  return { ...meta, title: { absolute: page.title }, alternates: { ...meta.alternates, types: { "text/markdown": pathOf(page, "index.md") } } }
}
