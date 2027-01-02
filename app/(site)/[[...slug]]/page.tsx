import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { GuidePage } from "@/components/site/guide-page"
import { snippetOf } from "@/lib/site/link"
import { pageMetadata } from "@/lib/site/meta"
import { pageAt } from "@/lib/site/pages.mjs"
import { sitePages } from "@/lib/site/site"

// THE WHOLE SITE IS THIS ONE ROUTE. A page is a Markdown file of `guide/` or `own/guide/`, its address is its place; every page is built
// beforehand, and an address without a file is a real 404.
export const dynamicParams = true // `false` loses the page at the first redraw: lib/site/addresses.mjs
export const generateStaticParams = () => sitePages().map((p) => ({ slug: p.path.split("/").filter(Boolean) }))

type Props = { params: Promise<{ slug?: string[] }> }
const asked = async ({ params }: Props) => pageAt(`/${((await params).slug ?? []).join("/")}`, sitePages())

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = await asked(props)
  return page ? pageMetadata(page, snippetOf(page)) : {}
}

export default async function Page(props: Props) {
  const page = await asked(props)
  if (!page) notFound()
  return <GuidePage page={page} />
}
