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

export function guidePage(p: { site: string; siteName: string; url: string; heading: string; answer: string; changed: string | null; image?: string }): Schema {
  return {
    ...context, "@type": "TechArticle", headline: p.heading, description: p.answer, url: p.url, inLanguage: "en",
    ...(p.image ? { image: p.image } : {}), ...(p.changed ? { dateModified: p.changed } : {}),
    isPartOf: { "@type": "WebSite", name: p.siteName, url: p.site },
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
