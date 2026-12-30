import { linkPicture } from "@/lib/site/link-picture.mjs"
import { pageAt, siteRoot } from "@/lib/site/pages.mjs"
import { siteFrame, sitePages } from "@/lib/site/site"

// `/<page>/snippet.png`, the picture of a link to the page (`next.config.ts` leads here).
export const dynamic = "force-static"
export const dynamicParams = false
export const generateStaticParams = () => sitePages().map((p) => ({ slug: p.path.split("/").filter(Boolean) }))

export async function GET(_: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const page = pageAt(`/${((await params).slug ?? []).join("/")}`, sitePages())
  if (!page) return new Response("There is no such page", { status: 404 })
  const png = await linkPicture({ heading: page.heading, answer: page.answer, guide: siteFrame().guide, road: page.road, root: siteRoot() })
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=300, stale-while-revalidate=86400" } })
}
