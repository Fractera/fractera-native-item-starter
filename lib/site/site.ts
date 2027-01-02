import "server-only"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { cache } from "react"
import type { AskWords } from "@/components/ask-google/google"
import { getAppConfig } from "@/config/app-config"
import { resolveSocialLinks, socialHref, socialUrls } from "@/config/app-config.defaults"
import { logoIconUrl, usesLogoIcons } from "@/lib/logo-icons"
import { isStarter, passport } from "@/lib/site/meta"
import { guideAddress } from "@/lib/site/own-address.mjs"
import { factsOf } from "@/lib/site/facts.mjs"
import { FOLDERS, ownRoot, readPages, siteRoot, type SitePage } from "@/lib/site/pages.mjs"

type Words = { title: string; text: string }
type FrameFile = { starter: Words; action: Words; take: Words & { button: string }; zone: string; ofStarterAddress: string; address?: string; install: { text: string; href: string }; fractera: [string, string][]; ofStarter: [string, string][]; networks: [string, string][]; link: { open: string; more: string; ticks: string[] } }
export type SiteFrame = FrameFile & { name: string; address: string; file: string; guide: string; logo: string; repository: string | null; analytics: string | null; mark: string; ticks: string[]; own: [string, string][]; sameAs: string[] }

/** A file of words: `own/guide/<name>` wins over `guide/<name>`, field by field. */
function words<T>(name: string): Partial<T> {
  return FOLDERS.reduce<Partial<T>>((all, f) => {
    const file = join(f.own ? ownRoot() : siteRoot(), f.dir, name)
    return existsSync(file) ? { ...all, ...(JSON.parse(readFileSync(file, "utf8")) as Partial<T>) } : all
  }, {})
}
const named = <T,>(value: T, name: string, address = ""): T => JSON.parse(JSON.stringify(value).split("%NAME%").join(name).split("%ADDRESS%").join(address)) as T

/** What stands around every page: the name of the guide, its buttons and its links. `own/guide/site.json` wins over `guide/site.json`. */
export const siteFrame = cache((): SiteFrame => {
  const cfg = getAppConfig(), p = passport()
  const file = words<FrameFile>("site.json") as FrameFile, address = guideAddress({ name: p.name, starter: isStarter(), file })
  return {
    ...named(file, p.name), name: p.name, address, file: `${address.split(".")[0]}-guide.txt`, guide: `${p.name} Guide`, repository: p.repository ?? null,
    // The starter is Fractera's own site: its foot leads to all of Fractera and its picture says what is free. An element of a person carries the short row alone.
    fractera: isStarter() ? [...file.fractera, ...file.ofStarter, ...file.networks] : file.fractera, ticks: isStarter() ? file.link.ticks : [], mark: "public/icons/icon-192.png",
    // The element's own networks (seo.socialLinks of APP-CONFIG) stand in the foot under its name; a search reads them as the same author, and in the starter Fractera's two.
    own: resolveSocialLinks(cfg.seo).map((l): [string, string] => [l.name, socialHref(l)]),
    sameAs: [...socialUrls(cfg.seo), ...(isStarter() ? file.networks.map(([, href]) => href) : [])],
    logo: usesLogoIcons(cfg) ? logoIconUrl(48) : "/icons/favicon-48.png",
    analytics: cfg.analytics.enabled && cfg.analytics.googleAnalyticsId ? cfg.analytics.googleAnalyticsId : null,
  }
})

/** The words of the chat through Google. Its way to the starter is the button «Install», unless the file names another. */
export const askWords = cache((): AskWords => {
  const { name, install, address } = siteFrame()
  return named({ start: install.href, ...words<AskWords>("ask.json") } as AskWords, name, address)
})

const ANALYTICS = (id: string) => `## Google Analytics

With your consent this site measures its visits with Google Analytics (measurement ID ${id}), a service of Google. It shows which pages are read and how visitors arrive.

Until you press “Accept” nothing of Google is loaded. After it Google sets two cookies: \`_ga\` tells one visitor from another, \`_ga_…\` keeps the state of the visit; both live for two years. “Cookie settings” at the bottom of every page asks you again.`

/** The pages with every empty place filled. The lists of the code go first, for a heading in them may carry the name. What is filled: the name of the element, the name of its site, what the legal pages say of analytics, what the code says of itself. */
export const sitePages = cache((): SitePage[] => {
  const f = siteFrame()
  return readPages(siteRoot(), { ...factsOf(siteRoot()), "{{analytics}}": f.analytics ? ANALYTICS(f.analytics) : "", "%NAME%": f.name, "%SITE%": f.guide }, ownRoot())
})
