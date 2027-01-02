// @api give one page of the guide as plain text for an agent
import { pageAt } from "@/lib/site/pages.mjs"
import { sitePages } from "@/lib/site/site"
import { pageText } from "@/lib/site/texts"

// `/<page>/index.md`, the page as Markdown for an agent (`next.config.ts` leads here).
export const dynamic = "force-static"
export const dynamicParams = true // `false` loses the page at the first redraw: lib/site/addresses.mjs
export const generateStaticParams = () => sitePages().map((p) => ({ slug: p.path.split("/").filter(Boolean) }))

export async function GET(_: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const page = pageAt(`/${((await params).slug ?? []).join("/")}`, sitePages())
  return page ? pageText(page) : new Response("There is no such page", { status: 404 })
}
