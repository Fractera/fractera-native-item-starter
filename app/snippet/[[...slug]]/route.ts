// @api draw the picture that a messenger shows beside a link
import { linkOf } from "@/lib/site/link"
import { linkPicture } from "@/lib/site/link-picture.mjs"
import { pageAt } from "@/lib/site/pages.mjs"
import { sitePages } from "@/lib/site/site"

// `/<page>/snippet.png`, the picture of a link to the page (`next.config.ts` leads here). The pages name it with the mark of its content: lib/site/link-mark.mjs
export const dynamic = "force-static"
export const dynamicParams = true // `false` loses the page at the first redraw: lib/site/addresses.mjs
export const generateStaticParams = () => sitePages().map((p) => ({ slug: p.path.split("/").filter(Boolean) }))

export async function GET(_: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const page = pageAt(`/${((await params).slug ?? []).join("/")}`, sitePages())
  if (!page) return new Response("There is no such page", { status: 404 })
  return new Response(new Uint8Array(await linkPicture(linkOf(page))), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=300, stale-while-revalidate=86400" } })
}
