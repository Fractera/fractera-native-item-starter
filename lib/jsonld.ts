import type { AppConfig } from "@/config/app-config.defaults"
import { socialUrls } from "@/config/app-config.defaults"

// WHAT A MACHINE READS IN THE HEAD: whose site this is, what a page is, its questions and the way to it (schema.org).
type Schema = Record<string, unknown>
const context = { "@context": "https://schema.org" }

export function organization(cfg: AppConfig, name: string, description: string): Schema {
  const sameAs = socialUrls(cfg.seo)
  return {
    ...context, "@type": "Organization", name, url: cfg.url, description,
    ...(cfg.logo ? { logo: new URL(cfg.logo, cfg.url || "http://localhost").toString() } : {}),
    ...(cfg.mailSupport ? { email: cfg.mailSupport } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  }
}

const FRACTERA = { "@type": "WebSite", name: "Fractera", url: "https://fractera.ai" }

/** The home alone says what the site is: one WebSite of the whole guide, a part of Fractera. */
export function website(p: { site: string; name: string; about: string }): Schema {
  return { ...context, "@type": "WebSite", name: p.name, url: `${p.site}/`, description: p.about, inLanguage: "en", isPartOf: FRACTERA }
}

export function software(p: { site: string; name: string; about: string; code: string | null; image: string }): Schema {
  return {
    ...context, "@type": "SoftwareApplication", name: p.name, url: `${p.site}/`, description: p.about, image: p.image,
    applicationCategory: "DeveloperApplication", operatingSystem: "macOS, Linux, Windows", ...(p.code ? { sameAs: [p.code] } : {}),
  }
}

export function article(p: { site: string; siteName: string; url: string; heading: string; answer: string; changed: string | null; image: string }): Schema {
  return {
    ...context, "@type": "Article", headline: p.heading, description: p.answer, url: p.url, inLanguage: "en", image: p.image,
    ...(p.changed ? { dateModified: p.changed } : {}), isPartOf: { "@type": "WebSite", name: p.siteName, url: `${p.site}/` },
  }
}

export function questions(list: { question: string; answer: string }[]): Schema {
  return {
    ...context, "@type": "FAQPage",
    mainEntity: list.map((q) => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.answer } })),
  }
}

export function breadcrumbs(items: { name: string; url: string }[]): Schema {
  return { ...context, "@type": "BreadcrumbList", itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.url })) }
}
