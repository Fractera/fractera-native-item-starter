import { notFound } from "next/navigation"
import { GuidePage } from "@/components/site/guide-page"
import { listPrototypes, prototypeStyle } from "@/lib/prototypes"
import { pageAt } from "@/lib/site/pages.mjs"
import { sitePages } from "@/lib/site/site"

// A design is judged on the real home page: the same text in the colours, the fonts and the shapes of `own/prototypes/<id>/tokens.json`.
// The gate (`proxy.ts`) opens it to the architect alone.
export const dynamicParams = true // `false` loses the page at the first redraw: lib/site/addresses.mjs
export const generateStaticParams = () => listPrototypes().map((p) => ({ id: p.id }))
export const metadata = { robots: { index: false } }

export default async function PrototypePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, style = prototypeStyle(id), home = pageAt("/", sitePages())
  if (!style || !home) notFound()
  return (
    <>
      {style.fontLinks.map((href) => <link key={href} rel="stylesheet" href={href} />)}
      <style dangerouslySetInnerHTML={{ __html: style.css }} />
      <GuidePage page={home} prototype={id} />
    </>
  )
}
