import type { Metadata } from "next"
import { englishValue, getAppConfig } from "@/config/app-config"
import type { AppConfig } from "@/config/app-config.defaults"
import { iconUrl, resolveBrandName, twitterHandle } from "@/config/app-config.defaults"
import { logoIconUrl, usesLogoIcons } from "@/lib/logo-icons"

// THE HEAD OF A PAGE, one form for all of them. The project's settings give the brand, the icons and the marks of the search consoles, the
// page gives its title, its description and its address.
type PageHead = { title?: string; description?: string; pathname?: string; image?: string | null; noIndex?: boolean }

const DESCRIPTION = 160
const short = (text: string) => (text.length <= DESCRIPTION ? text : `${text.slice(0, DESCRIPTION - 3)}...`)

function icons(cfg: AppConfig): NonNullable<Metadata["icons"]> {
  const set = cfg.iconSet
    ? [iconUrl(cfg, "favicon_ico"), iconUrl(cfg, "favicon_32"), iconUrl(cfg, "icon_192"), iconUrl(cfg, "icon_512"), iconUrl(cfg, "apple_touch_icon")]
    : usesLogoIcons(cfg)
      ? ["/favicon.ico", logoIconUrl(32), logoIconUrl(192), logoIconUrl(512), logoIconUrl(180)]
      : [cfg.icons.faviconAny, cfg.icons.icon32, cfg.icons.icon192, cfg.icons.icon512, cfg.icons.appleTouch]
  const [any, small, middle, large, apple] = set
  const icon = (url: string | null | undefined, sizes: string, rel = "icon", type = "image/png") => (url ? [{ url, rel, sizes, type }] : [])
  return [
    ...icon(any, "any", "icon", "image/x-icon"), ...icon(small, "32x32"), ...icon(middle, "192x192"), ...icon(large, "512x512"),
    ...icon(apple, "180x180", "apple-touch-icon"),
  ] as NonNullable<Metadata["icons"]>
}

export function constructMetadata(head: PageHead = {}): Metadata {
  const cfg = getAppConfig()
  const name = englishValue("name") || resolveBrandName(cfg) || "Fractera"
  const title = head.title ?? name
  const description = short(head.description ?? englishValue("description") ?? "")
  const image = head.image === undefined ? cfg.images.ogImage : head.image
  // Without a permanent address nothing is given to a search engine: a temporary one dies within hours and takes the place of the real one.
  const permanent = Boolean(cfg.url)
  const index = permanent && !head.noIndex && cfg.seo.robotsIndex && cfg.seo.indexing === "allow"
  const canonical = permanent && head.pathname ? new URL(head.pathname, cfg.url).toString() : undefined
  const verification = {
    ...(cfg.seo.googleVerification ? { google: cfg.seo.googleVerification } : {}),
    ...(cfg.seo.yandexVerification ? { yandex: cfg.seo.yandexVerification } : {}),
  }
  return {
    ...(permanent ? { metadataBase: new URL(cfg.url) } : {}),
    title: { default: title, template: `%s | ${name}` },
    description,
    applicationName: name,
    authors: [{ name: cfg.author.name, url: cfg.author.url }],
    ...(canonical ? { alternates: { canonical } } : {}),
    icons: icons(cfg),
    openGraph: {
      type: "website", title, description, url: canonical, siteName: englishValue("og.siteName") || name, locale: "en",
      ...(image ? { images: [{ url: image, width: 1200, height: 630, alt: title }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description, ...(image ? { images: [image] } : {}), site: twitterHandle(cfg.seo), creator: twitterHandle(cfg.seo) },
    robots: { index, follow: permanent && cfg.seo.robotsFollow, googleBot: { index, "max-snippet": -1, "max-image-preview": "large" } },
    ...(Object.keys(verification).length ? { verification } : {}),
  }
}
