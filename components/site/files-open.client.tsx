"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

/** Opens every folder of the tree it stands in, or closes them all. The folders themselves open without it. */
export function OpenAll() {
  const [all, setAll] = useState(false)
  const press = (button: HTMLElement) => {
    button.closest("figure")?.querySelectorAll("details").forEach((d) => { d.open = !all })
    setAll(!all)
  }
  return <Button variant="outline" className="h-10 shrink-0 px-3.5" onClick={(e) => press(e.currentTarget)}>{all ? "Close all" : "Open all"}</Button>
}
