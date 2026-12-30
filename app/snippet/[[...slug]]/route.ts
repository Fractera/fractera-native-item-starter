import { pageAt } from "@/lib/site/pages.mjs"
import { sitePages } from "@/lib/site/site"
import { snippetResponse } from "@/lib/snippet/page-snippet"

// `/<page>/snippet.png`, the picture of a link to the page (`next.config.ts` leads here).
export const dynamic = "force-static"
export const dynamicParams = false
export const generateStaticParams = () => sitePages().map((p) => ({ slug: p.path.split("/").filter(Boolean) }))

export async function GET(_: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const page = pageAt(`/${((await params).slug ?? []).join("/")}`, sitePages())
  return page ? snippetResponse(page.heading, page.answer) : new Response("There is no such page", { status: 404 })
}
