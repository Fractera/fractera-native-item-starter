// @api tell a phone the name and the icon of this site
import type { MetadataRoute } from "next"
import { getAppConfig } from "@/config/app-config"
import { logoIconUrl, usesLogoIcons } from "@/lib/logo-icons"
import { siteFrame } from "@/lib/site/site"

export const dynamic = "force-static"

export default function manifest(): MetadataRoute.Manifest {
  const { guide, name } = siteFrame(), logo = usesLogoIcons(getAppConfig())
  return {
    name: guide, short_name: name, start_url: "/", display: "browser", lang: "en", background_color: "#f5f4ed", theme_color: "#0b1220",
    icons: ([192, 512] as const).map((size) => ({ src: logo ? logoIconUrl(size) : `/icons/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png" })),
  }
}
