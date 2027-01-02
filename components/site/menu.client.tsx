"use client"

import { useState } from "react"
import Link from "next/link"
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "@/components/ui/navigation-menu"
import { cn } from "@/lib/utils"

/** One page as a line of the menu: its name and the question it answers. */
export type MenuPage = { path: string; name: string; heading: string }
/** A chapter: the page it opens with, its own pages, whether the reader is inside it. */
export type MenuChapter = MenuPage & { answer: string; here: boolean; pages: MenuPage[] }

/** More lines than this stand in two columns. */
const COLUMN = 6
/** The width of a panel in rem, and the edge of the window it never crosses, in points. */
const WIDE = 54, NARROW = 38, EDGE = 16
const widthOf = (c: MenuChapter) => (c.pages.length > COLUMN ? WIDE : NARROW)

/** How far a panel moves to the left from its button, so that it stays under the button and inside the window. */
const shiftOf = (left: number, width: number, screen: number) => Math.round(Math.max(EDGE, Math.min(left, screen - EDGE - width)) - left)

const BUTTON = "h-10 bg-transparent px-3 text-[0.9375rem] font-normal text-sidebar-foreground underline-offset-8 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus:bg-transparent focus:text-sidebar-foreground"

/** A page with nothing inside it is a plain link of the same look: a panel would hold one card. */
function Plain({ page, here }: { page: MenuPage; here: boolean }) {
  return (
    <NavigationMenuItem>
      <NavigationMenuLink asChild className={cn(BUTTON, "flex-row items-center rounded-md aria-[current=page]:underline")}>
        <Link href={page.path} aria-current={here ? "page" : undefined}>{page.name}</Link>
      </NavigationMenuLink>
    </NavigationMenuItem>
  )
}

/**
 * The sections in the head of a computer: the home and a section of one page are links, any other opens a panel with its first page as the large card and every page inside it as a line.
 * It is the navigation menu of shadcn without its shared viewport: every panel hangs under its own button, so the hand goes straight down to it. A closed panel is not in the HTML; the list of the phone (`frame.tsx`) is, with every link of the site.
 */
export function SiteMenu({ home, chapters, path }: { home: MenuPage | null; chapters: MenuChapter[]; path: string }) {
  const [shift, setShift] = useState(0)
  const place = (opened: string) => {
    const c = chapters.find((x) => x.path === opened), button = c && document.querySelector(`[data-chapter="${CSS.escape(opened)}"]`)
    if (!c || !button) return
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), screen = document.documentElement.clientWidth
    setShift(shiftOf(button.getBoundingClientRect().left, Math.min(widthOf(c) * rem, screen - 2 * EDGE), screen))
  }
  return (
    <NavigationMenu data-block="mn4u1" aria-label="Chapters" delayDuration={80} viewport={false} onValueChange={place} className="hidden flex-none lg:flex noscript:hidden!">
      <NavigationMenuList className="gap-0.5">
        {home && <Plain page={home} here={path === home.path} />}
        {chapters.map((c) => c.pages.length === 0 ? <Plain key={c.path} page={c} here={c.here} /> : (
          <NavigationMenuItem key={c.path} value={c.path}>
            <NavigationMenuTrigger
              data-chapter={c.path}
              aria-current={c.here || undefined}
              className={cn(BUTTON, "aria-[current=true]:underline data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:focus:bg-sidebar-accent")}
            >
              {c.name}
            </NavigationMenuTrigger>
            <NavigationMenuContent style={{ left: shift }} className={cn("z-50", c.pages.length > COLUMN ? "md:w-[min(54rem,calc(100vw-2rem))]" : "md:w-[min(38rem,calc(100vw-2rem))]")}>
              <div data-block="mn4u2" className={cn("grid max-h-[calc(100dvh-6rem)] gap-2 overflow-y-auto font-sans", c.pages.length > COLUMN ? "grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)]" : "grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]")}>
                <NavigationMenuLink asChild active={path === c.path} className="justify-end gap-2 rounded-md bg-muted p-5">
                  <Link href={c.path}>
                    <span className="text-lg leading-tight font-semibold">{c.name}</span>
                    <span className="text-sm leading-snug text-muted-foreground">{c.answer}</span>
                  </Link>
                </NavigationMenuLink>
                <ul data-block="mn4u3" className={cn("grid content-start gap-0.5", c.pages.length > COLUMN && "grid-cols-2")}>
                  {c.pages.map((p) => (
                    <li data-block="mn4u4" key={p.path}>
                      <NavigationMenuLink asChild active={path === p.path} className="px-3 py-2.5">
                        <Link href={p.path}>
                          <span className="text-[0.9375rem] leading-snug font-medium">{p.name}</span>
                          <span className="text-sm leading-snug text-muted-foreground">{p.heading}</span>
                        </Link>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  )
}
