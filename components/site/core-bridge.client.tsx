"use client"

import { type ComponentType, useEffect, useState } from "react"

/** What the core alone needs on a page: its preview shows and finds the blocks, its report tells what a build has done. A visitor's browser
 *  loads none of it. A word of the core that came before the piece was here is said to it again. */
export function CoreBridge() {
  const [pieces, setPieces] = useState<ComponentType[]>([])
  useEffect(() => {
    const early: MessageEvent[] = [], keep = (e: MessageEvent) => { early.push(e) }
    const wanted: Promise<ComponentType>[] = []
    if (window.parent !== window) {
      window.addEventListener("message", keep)
      wanted.push(import("@/components/block-highlight/block-highlight.client").then((m) => m.BlockHighlight))
    }
    if (new URL(window.location.href).searchParams.has("report")) wanted.push(import("@/components/task-report/task-report.client").then((m) => m.TaskReport))
    if (wanted.length) void Promise.all(wanted).then((all) => {
      setPieces(all)
      setTimeout(() => {
        window.removeEventListener("message", keep)
        for (const e of early) window.dispatchEvent(new MessageEvent("message", { data: e.data, origin: e.origin, source: e.source }))
      }, 50)
    })
    return () => window.removeEventListener("message", keep)
  }, [])
  return pieces.map((Piece, i) => <Piece key={i} />)
}
