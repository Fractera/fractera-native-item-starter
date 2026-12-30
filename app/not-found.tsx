import Link from "next/link"
import { SiteFoot } from "@/components/site/frame"
import { H1, Lead } from "@/components/ui/typography"
import { chapters } from "@/lib/site/pages.mjs"
import { siteFrame, sitePages } from "@/lib/site/site"

export const metadata = { title: { absolute: "There is no such page" }, robots: { index: false } }

export default function NotFound() {
  const pages = sitePages(), frame = siteFrame()
  return (
    <>
      <main data-block="e1jev" className="mx-auto min-h-[70dvh] w-full max-w-(--app-w) px-5 py-20 sm:px-6">
        <H1 data-block="fmd4p">There is no such page</H1>
        <Lead data-block="tj2ol" className="mt-5">The address may be old or have a letter too many. Everything the guide has is here:</Lead>
        <ul data-block="sbyc7" className="mt-6">
          <li data-block="zqmil"><Link href="/" className="flex min-h-11 items-center border-t text-tone-reach hover:underline">{frame.guide}</Link></li>
          {chapters(pages).map((c) => <li data-block="rgqay" key={c.page.path}><Link href={c.page.path} className="flex min-h-11 items-center border-t text-tone-reach hover:underline">{c.page.name}</Link></li>)}
        </ul>
      </main>
      <SiteFoot page={null} pages={pages} frame={frame} />
    </>
  )
}
