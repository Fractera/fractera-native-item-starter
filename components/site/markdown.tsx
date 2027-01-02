import Link from "next/link"
import { Children, type ReactElement, type ReactNode } from "react"
import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import { CompareDrawing, ExchangeDrawing, FanDrawing, HintDrawing, RoadDrawing, VersionsDrawing } from "@/components/site/drawings"
import { FilesDrawing } from "@/components/site/files"
import { Picture } from "@/components/site/picture"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { H2, H3, H4, P } from "@/components/ui/typography"
import { anchor, blockOf, PICTURES } from "@/lib/site/pages.mjs"
import { screensTogether } from "@/lib/site/screens.mjs"

/** The words of a piece of the page, without its marks. */
const wordsOf = (node: ReactNode): string =>
  Children.toArray(node).map((c) => (typeof c === "object" && "props" in c ? wordsOf((c as ReactElement<{ children?: ReactNode }>).props.children) : String(c))).join("")

/** A name of a tree is code when it can be typed: a folder, a road, a command. Several plain words are a phrase and are read as a phrase. */
const isPhrase = (name: string) => /\s/.test(name) && !/[/=<>{}[\]]|^npm /.test(name)

/** Names with words beside them: a line is `name | what it is`, two spaces are one level. On a phone the words go under the name. */
function Tree({ text }: { text: string }) {
  return (
    <ul data-block={`tree${blockOf(text)}`} className="my-6 rounded-xl border bg-card px-4 py-3 sm:px-5">
      {text.split("\n").filter((l) => l.trim()).map((line, i) => {
        const [name, note = ""] = line.split("|").map((s) => s.trimEnd())
        const depth = (name.length - name.trimStart().length) / 2
        return (
          <li data-block={`branch${blockOf(name)}`} key={i} style={{ paddingInlineStart: `${depth * 1.1}rem` }} className="grid gap-x-5 border-b py-2 last:border-b-0 sm:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
            <span className={isPhrase(name.trim()) ? "text-[1rem] leading-6 font-semibold" : "font-mono text-[0.875rem] leading-6 font-medium [overflow-wrap:anywhere]"}>{name.trim()}</span>
            {note && <span className="text-[0.9375rem] leading-6 text-muted-foreground">{note.trim()}</span>}
          </li>
        )
      })}
    </ul>
  )
}

/** The name of a file or an address goes on after a slash, never inside a word: a narrow cell of a phone holds half of it. */
const breaks = (name: ReactNode) => typeof name !== "string" ? name : name.split(/(?<=[/_?=&])(?=[^/_?=&])/).flatMap((piece, i) => (i ? [<wbr key={i} />, piece] : [piece]))

function Block({ children }: { children?: ReactNode }) {
  const code = Children.toArray(children)[0] as ReactElement<{ className?: string; children?: ReactNode }> | undefined
  const text = wordsOf(code?.props.children).replace(/\n$/, "")
  const Drawn = { "language-tree": Tree, "language-road": RoadDrawing, "language-exchange": ExchangeDrawing, "language-fan": FanDrawing, "language-compare": CompareDrawing, "language-files": FilesDrawing, "language-hint": HintDrawing, "language-versions": VersionsDrawing }[code?.props.className ?? ""]
  if (Drawn) return <Drawn text={text} />
  // A long line goes on under itself: on a phone nothing says that a box can be moved sideways.
  return <pre data-block={`code${blockOf(text)}`} translate="no" className="my-6 rounded-xl bg-sidebar px-4 py-4 font-mono text-[0.84375rem] leading-relaxed whitespace-pre-wrap text-sidebar-foreground [overflow-wrap:anywhere] sm:px-5">{breaks(text)}</pre>
}

/** The notes of a screen: a number as it stands on the picture, the name of the place, one sentence under it. */
const Notes = ({ children }: { children?: ReactNode }) => <ol data-block={`notes${blockOf(wordsOf(children))}`} className="grid content-start gap-4">{children}</ol>
function Note({ number, children }: { number: string; children?: ReactNode }) {
  return (
    <li data-block={`note${blockOf(wordsOf(children))}`} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 text-[1rem] leading-normal">
      <span aria-hidden className="grid size-7 place-items-center rounded-full bg-mark font-sans text-sm font-semibold text-mark-foreground tabular-nums">{number}</span>
      <div data-block="nt4wd" className="[&_strong]:block [&_strong]:leading-7">{children}</div>
    </li>
  )
}

// `data-block` is made of the first words of a block: the core names it when the architect points at it, and an agent finds it in the file by them.
const parts: Components = {
  h2: ({ children }) => <H2 data-block={blockOf(wordsOf(children))} id={anchor(wordsOf(children))} className="mt-14 mb-4 first:mt-0">{children}</H2>,
  h3: ({ children }) => <H3 data-block={blockOf(wordsOf(children))} id={anchor(wordsOf(children))} className="mt-9 mb-2">{children}</H3>,
  h4: ({ children }) => <H4 data-block={blockOf(wordsOf(children))} id={anchor(wordsOf(children))} className="mt-6 mb-1">{children}</H4>,
  p: ({ children }) => <P data-block={`text${blockOf(wordsOf(children))}`} className="mt-4 first:mt-0">{children}</P>,
  ul: ({ children }) => <ul data-block={`list${blockOf(wordsOf(children))}`} className="mt-4 list-disc space-y-1.5 ps-5 marker:text-tone-reach">{children}</ul>,
  ol: ({ children, ...o }) => "data-notes" in o ? <Notes>{children}</Notes> : <ol data-block={`steps${blockOf(wordsOf(children))}`} className="mt-4 list-decimal space-y-1.5 ps-6 marker:font-sans marker:text-[0.9em] marker:font-semibold marker:text-tone-reach">{children}</ol>,
  li: ({ children, ...o }) => "data-note" in o ? <Note number={String(o["data-note"])}>{children}</Note> : <li data-block={`line${blockOf(wordsOf(children))}`} className="ps-1 leading-(--type-leading)">{children}</li>,
  // A screen and its notes (`lib/site/screens.mjs`): side by side, on a phone one under the other. The picture keeps its 456 points.
  figure: ({ children }) => <figure data-block={`screen${blockOf(wordsOf(children))}`} className="my-8 grid items-start gap-x-7 gap-y-5 md:grid-cols-[minmax(0,28.5rem)_minmax(0,1fr)]">{children}</figure>,
  a: ({ href = "", children }) => {
    const look = "text-tone-reach underline decoration-1 underline-offset-[0.18em] hover:decoration-2"
    return href.startsWith("/") || href.startsWith("#") ? <Link href={href} className={look}>{children}</Link> : <a href={href} rel="noopener" className={look}>{children}</a>
  },
  // Words a person says to the agent: each paragraph of a quotation is one message.
  blockquote: ({ children }) => (
    <blockquote data-block={`said${blockOf(wordsOf(children))}`} className="my-6 flex flex-col items-start gap-2.5 [&>p]:mt-0 [&>p]:rounded-[1.1rem_1.1rem_1.1rem_0.3rem] [&>p]:bg-accent [&>p]:px-4 [&>p]:py-2 [&>p]:leading-snug [&>p]:text-accent-foreground">{children}</blockquote>
  ),
  code: ({ children }) => <code translate="no" className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.84em] [overflow-wrap:anywhere]">{breaks(children)}</code>,
  pre: Block,
  hr: () => <hr className="my-10" />,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  img: ({ src, alt = "" }) => <Picture name={String(src).replace(`/${PICTURES}/`, "")} alt={alt} />,
  table: ({ children }) => <div data-block={`table${blockOf(wordsOf(children))}`} className="my-6 rounded-xl border bg-card"><Table data-block={`rows${blockOf(wordsOf(children))}`} className="font-sans text-[0.9375rem] leading-normal">{children}</Table></div>,
  thead: ({ children }) => <TableHeader>{children}</TableHeader>,
  tbody: ({ children }) => <TableBody>{children}</TableBody>,
  tr: ({ children }) => <TableRow data-block={`row${blockOf(wordsOf(children))}`}>{children}</TableRow>,
  th: ({ children }) => <TableHead className="h-auto px-4 [&_code]:[overflow-wrap:break-word] py-2.5 align-bottom leading-snug whitespace-normal text-muted-foreground">{children}</TableHead>,
  td: ({ children }) => <TableCell className="min-w-32 px-4 [&_code]:[overflow-wrap:break-word] py-3 align-top whitespace-normal">{children}</TableCell>,
}

/** A text of the guide in Markdown, dressed by the primitives of the element. No script goes to the reader. */
export function Markdown({ text }: { text: string }) {
  return <ReactMarkdown remarkPlugins={[remarkGfm, screensTogether]} components={parts}>{text}</ReactMarkdown>
}
