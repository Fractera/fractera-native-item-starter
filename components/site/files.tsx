import { ChevronRight } from "lucide-react"
import { OpenAll } from "@/components/site/files-open.client"
import { filesOf, type TreeFile } from "@/lib/site/drawings.mjs"
import { blockOf } from "@/lib/site/pages.mjs"
import { cn } from "@/lib/utils"

// THE TREE OF FILES: a frame in which a press opens a folder, down to the last file. The look is the file tree of shadcn (block `sidebar-11`):
// a chevron that turns, a folder, a thin line that leads down. A folder is a native `<details>`, so it opens by touch, by keyboard and
// without a script, and every name stands in the page for a search and for an agent.

/** A line that is no file: the title of the files beside the folders. */
const isTitle = (row: TreeFile) => row.name.endsWith(":")
const count = (rows: TreeFile[]): [number, number] => rows.filter((r) => !r.later).reduce(([files, folders], r) => {
  const [f, d] = count(r.inside)
  return [files + f + (r.folder || isTitle(r) ? 0 : 1), folders + d + (r.folder ? 1 : 0)]
}, [0, 0] as [number, number])

/** A form with places to fill in, `<day>.json`: its files are not counted. */
const isForm = (rows: TreeFile[]): boolean => rows.some((r) => !r.later && (r.name.startsWith("<") || isForm(r.inside)))

/** Four hundred rows have one look, `.files` of styles/files.css: a row carries its name alone, so the page stays light. */
function Row({ row, at }: { row: TreeFile; at: string }) {
  const path = `${at}${row.name}`, name = row.name.replace(/[/:]$/, "")
  const words = <>{name}{row.note && <small translate="yes">{row.note}</small>}{row.number && <b>{row.number}</b>}</>
  if (isTitle(row)) return <li data-block={`file${blockOf(path)}`} translate="yes" className="title">{words}</li>
  if (!row.inside.length) return <li data-block={`file${blockOf(path)}`} className={cn(row.folder && "empty", row.later && "later") || undefined}>{words}</li>
  return (
    <li data-block={`file${blockOf(path)}`} className={cn("folder", row.later && "later")}>
      {/* @no-js the folders open without a script */}
      <details open={path === "own/"}>
        <summary><ChevronRight aria-hidden />{words}</summary>
        <ul data-block={`inside${blockOf(path)}`}>{row.inside.map((r) => <Row key={r.name} row={r} at={path} />)}</ul>
      </details>
    </li>
  )
}

export function FilesDrawing({ text }: { text: string }) {
  const rows = filesOf(text), [files, folders] = count(rows)
  return (
    <figure data-block={`files${blockOf(text)}`} className="my-7 overflow-hidden rounded-xl border bg-card">
      <figcaption data-block="t7wqe" className="flex min-h-13 items-center justify-between gap-3 border-b px-3.5 py-1.5 font-sans text-[0.9375rem] leading-snug sm:px-5">
        <span><span className="font-semibold">Press a folder to open it</span>{!isForm(rows) && <span className="block text-[0.8125rem] text-muted-foreground tabular-nums">{files} files in {folders} folders</span>}</span>
        <OpenAll />
      </figcaption>
      <ul data-block="n4zpk" translate="no" className="files px-2 py-2 sm:px-4 sm:py-3">{rows.map((r) => <Row key={r.name} row={r} at="" />)}</ul>
    </figure>
  )
}
