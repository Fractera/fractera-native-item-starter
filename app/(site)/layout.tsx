import { AskCorner } from "@/components/ask-google/ask-corner.client"
import { askWords } from "@/lib/site/site"

/** Around every page of the site: the round button of the chat through Google. It draws itself after the first screen, so its place is empty in the HTML. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <div data-block="ag030" data-part="corner"><AskCorner w={askWords()} /></div>
    </>
  )
}
