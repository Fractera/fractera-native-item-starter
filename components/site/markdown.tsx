import Link from "next/link"
import { Children, type ReactElement, type ReactNode } from "react"
import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import { ExchangeDrawing, FanDrawing, RoadDrawing } from "@/components/site/drawings"
import { Picture } from "@/components/site/picture"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { H2, H3, H4, P } from "@/components/ui/typography"
import { anchor, PICTURES } from "@/lib/site/pages.mjs"

const wordsOf = (node: ReactNode): string =>
  Children.toArray(node).map((c) => (typeof c === "object" && "props" in c ? wordsOf((c as ReactElement<{ children?: ReactNode }>).props.children) : String(c))).join("")

/** A tree of folders or of roads: a line is `name | what it is`, two spaces are one level. On a phone the words go under the name. */
function Tree({ text }: { text: string }) {
  return (
    <ul className="my-6 rounded-xl border bg-card px-4 py-3 sm:px-5">
      {text.split("\n").filter((l) => l.trim()).map((line, i) => {
        const [name, note = ""] = line.split("|").map((s) => s.trimEnd())
        const depth = (name.length - name.trimStart().length) / 2
        return (
          <li key={i} style={{ paddingInlineStart: `${depth * 1.1}rem` }} className="grid gap-x-5 border-b py-2 last:border-b-0 sm:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
            <span className="font-mono text-[0.875rem] leading-6 font-medium [overflow-wrap:anywhere]">{name.trim()}</span>
            {note && <span className="text-[0.9375rem] leading-6 text-muted-foreground">{note.trim()}</span>}
          </li>
        )
      })}
    </ul>
  )
}

function Block({ children }: { children?: ReactNode }) {
  const code = Children.toArray(children)[0] as ReactElement<{ className?: string; children?: ReactNode }> | undefined
  const text = wordsOf(code?.props.children).replace(/\n$/, "")
  const Drawn = { "language-tree": Tree, "language-road": RoadDrawing, "language-exchange": ExchangeDrawing, "language-fan": FanDrawing }[code?.props.className ?? ""]
  if (Drawn) return <Drawn text={text} />
  return <pre tabIndex={0} className="my-6 overflow-x-auto rounded-xl bg-sidebar px-4 py-4 font-mono text-[0.84375rem] leading-relaxed text-sidebar-foreground sm:px-5">{text}</pre>
}

const parts: Components = {
  h2: ({ children }) => <H2 id={anchor(wordsOf(children))} className="mt-14 mb-4 first:mt-0">{children}</H2>,
  h3: ({ children }) => <H3 id={anchor(wordsOf(children))} className="mt-9 mb-2">{children}</H3>,
  h4: ({ children }) => <H4 id={anchor(wordsOf(children))} className="mt-6 mb-1">{children}</H4>,
  p: ({ children }) => <P className="mt-4 first:mt-0">{children}</P>,
  ul: ({ children }) => <ul className="mt-4 list-disc space-y-1.5 ps-5 marker:text-tone-reach">{children}</ul>,
  ol: ({ children }) => <ol className="mt-4 list-decimal space-y-1.5 ps-6 marker:font-sans marker:text-[0.9em] marker:font-semibold marker:text-tone-reach">{children}</ol>,
  li: ({ children }) => <li className="ps-1 leading-(--type-leading)">{children}</li>,
  a: ({ href = "", children }) => {
    const look = "text-tone-reach underline decoration-1 underline-offset-[0.18em] hover:decoration-2"
    return href.startsWith("/") || href.startsWith("#") ? <Link href={href} className={look}>{children}</Link> : <a href={href} rel="noopener" className={look}>{children}</a>
  },
  // Words a person says to the agent: each paragraph of a quotation is one message.
  blockquote: ({ children }) => (
    <blockquote className="my-6 flex flex-col items-start gap-2.5 [&>p]:mt-0 [&>p]:rounded-[1.1rem_1.1rem_1.1rem_0.3rem] [&>p]:bg-accent [&>p]:px-4 [&>p]:py-2 [&>p]:leading-snug [&>p]:text-accent-foreground">{children}</blockquote>
  ),
  code: ({ children }) => <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.84em] [overflow-wrap:anywhere]">{children}</code>,
  pre: Block,
  hr: () => <hr className="my-10" />,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  img: ({ src, alt = "" }) => <Picture name={String(src).replace(`/${PICTURES}/`, "")} alt={alt} />,
  table: ({ children }) => <div className="my-6 rounded-xl border bg-card"><Table className="font-sans text-[0.9375rem] leading-normal">{children}</Table></div>,
  thead: ({ children }) => <TableHeader>{children}</TableHeader>,
  tbody: ({ children }) => <TableBody>{children}</TableBody>,
  tr: ({ children }) => <TableRow>{children}</TableRow>,
  th: ({ children }) => <TableHead className="px-4 whitespace-normal text-muted-foreground">{children}</TableHead>,
  td: ({ children }) => <TableCell className="min-w-32 px-4 py-3 align-top whitespace-normal">{children}</TableCell>,
}

/** A text of the guide in Markdown, dressed by the primitives of the element. No script goes to the reader. */
export function Markdown({ text }: { text: string }) {
  return <ReactMarkdown remarkPlugins={[remarkGfm]} components={parts}>{text}</ReactMarkdown>
}
