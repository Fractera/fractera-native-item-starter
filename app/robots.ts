// @api tell a search engine which pages it may read
import type { MetadataRoute } from "next"
import { getAppConfig } from "@/config/app-config"
import { siteUrl } from "@/lib/site/meta"

export const dynamic = "force-static"

/** A temporary address belongs to nobody and lives for hours: only a site with an address of its own is open to a search. */
export default function robots(): MetadataRoute.Robots {
  const { seo } = getAppConfig(), site = siteUrl()
  if (!site || seo.indexing === "disallow") return { rules: [{ userAgent: "*", disallow: "/" }] }
  return {
    rules: [{ userAgent: "*", allow: ["/", "/api/config-image/icon-"], disallow: ["/api/", "/prototypes", ...(seo.disallowPaths ?? [])] }],
    sitemap: `${site}/sitemap.xml`,
  }
}
