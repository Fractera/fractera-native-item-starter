"use client"

import Link from "next/link"
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "@/components/ui/navigation-menu"
import { cn } from "@/lib/utils"

/** One page as a line of the menu: its name and the question it answers. */
export type MenuPage = { path: string; name: string; heading: string }
/** A chapter: the page it opens with, its own pages, whether the reader is inside it. */
export type MenuChapter = MenuPage & { answer: string; here: boolean; pages: MenuPage[] }

/** More lines than this stand in two columns. */
const COLUMN = 6

/**
 * The chapters in the head of a computer: each opens a panel with its first page as the large card and every page inside it as a line.
 * It is the navigation menu of shadcn. A closed panel is not in the HTML; the list of the phone (`frame.tsx`) is, with every link of the site.
 */
export function SiteMenu({ chapters, path }: { chapters: MenuChapter[]; path: string }) {
  return (
    <NavigationMenu data-block="mn4u1" aria-label="Chapters" delayDuration={80} className="hidden flex-none lg:flex noscript:hidden!">
      <NavigationMenuList className="gap-0.5">
        {chapters.map((c) => (
          <NavigationMenuItem key={c.path}>
            <NavigationMenuTrigger
              aria-current={c.here || undefined}
              className="h-10 bg-transparent px-3 text-[0.9375rem] font-normal text-sidebar-foreground underline-offset-8 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus:bg-transparent focus:text-sidebar-foreground aria-[current=true]:underline data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:focus:bg-sidebar-accent"
            >
              {c.name}
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              <div data-block="mn4u2" className={cn("grid max-h-[calc(100dvh-6rem)] gap-2 overflow-y-auto font-sans", c.pages.length > COLUMN ? "w-[54rem] grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)]" : "w-[38rem] grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]")}>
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
