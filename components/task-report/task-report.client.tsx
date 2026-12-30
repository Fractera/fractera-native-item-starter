"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

type Report = { task: string; done?: string[]; check?: string[] }

/** The report of a build for the architect at this machine: a page opened with `?report` says what was done and how to check it. */
export function TaskReport() {
  const [report, setReport] = useState<Report | null | "missing">(null)
  useEffect(() => {
    if (!["127.0.0.1", "localhost", "[::1]"].includes(window.location.hostname)) return
    fetch("/api/task-report", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { report?: Report | null } | null) => setReport(d?.report ?? "missing"))
      .catch(() => setReport("missing"))
  }, [])

  function close() {
    setReport(null)
    const url = new URL(window.location.href)
    url.searchParams.delete("report")
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash)
    const id = decodeURIComponent(url.hash.slice(1))
    const block = id ? (document.getElementById(id) ?? document.querySelector(`[data-block="${CSS.escape(id)}"]`)) : null
    block?.scrollIntoView({ block: "center", behavior: "instant" })
  }

  if (report === null) return null
  const lists: [string, string[]][] = report === "missing" ? [] : [["Done", report.done ?? []], ["How to check", report.check ?? []]]
  return (
    <Dialog open onOpenChange={(open) => { if (!open) close() }}>
      <DialogContent data-block="gnyl7" data-task-report className="max-h-[85dvh] overflow-y-auto font-sans">
        <DialogHeader data-block="mzt2u">
          <DialogTitle>What was done</DialogTitle>
          <DialogDescription>{report === "missing" ? "This build carries no report." : report.task}</DialogDescription>
        </DialogHeader>
        {lists.filter(([, rows]) => rows.length).map(([name, rows]) => (
          <section data-block="rkcym" key={name} className="text-sm">
            <p data-block="dctle" className="font-semibold">{name}</p>
            <ul data-block="nfex5" className="mt-1 list-disc ps-5 text-muted-foreground">{rows.map((r) => <li data-block="l39ph" key={r}>{r}</li>)}</ul>
          </section>
        ))}
      </DialogContent>
    </Dialog>
  )
}
