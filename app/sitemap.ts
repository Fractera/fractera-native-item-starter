// @api list the pages that a search engine may keep
import type { MetadataRoute } from "next"
import { isIndexed, siteUrl } from "@/lib/site/meta"
import { isLegal, PICTURES } from "@/lib/site/pages.mjs"
import { sitePages } from "@/lib/site/site"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const site = siteUrl()
  if (!site) return []
  return sitePages().filter((p) => isIndexed(p) && !isLegal(p)).map((p) => ({
    url: `${site}${p.path}`,
    ...(p.changed ? { lastModified: p.changed } : {}),
    ...(p.picture ? { images: [`${site}/${PICTURES}/${p.picture.file}`] } : {}),
  }))
}
