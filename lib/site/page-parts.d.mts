import type { SitePage } from "./pages.mjs"
/** The parts that stand inside the text of a page: `components/site/guide-page.tsx` owes a drawing to each. */
export type ArticlePart = "crumbs" | "road" | "heading" | "kind" | "answer" | "changed" | "buttons" | "cover" | "starter" | "illustration" | "contents" | "body" | "short" | "action" | "questions" | "ask" | "take" | "next"
export type PagePart = { on: ("home" | "page" | "legal")[]; what: string; when?: (page: SitePage) => boolean } & ({ id: ArticlePart; where: "article" } | { id: "menu" | "foot" | "corner"; where: "around" })
export const PARTS: PagePart[]
export function kindOf(page: SitePage): "home" | "page" | "legal"
export function partsOn(page: SitePage): PagePart[]
