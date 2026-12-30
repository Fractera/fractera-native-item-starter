import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

// Every text of the site has one owner, and it is here: a page never dresses a heading by itself. The sizes and the weight are variables
// of styles/globals.css, so an element's own design moves all of them at once.
type Props<T extends keyof React.JSX.IntrinsicElements> = ComponentProps<T>
const HEAD = "font-display font-(--heading-weight) text-foreground"

export function H1({ className, ...props }: Props<"h1">) {
  return <h1 className={cn(HEAD, "text-[length:var(--fs-h1)] leading-[1.1] tracking-[-0.014em]", className)} {...props} />
}
export function H2({ className, ...props }: Props<"h2">) {
  return <h2 className={cn(HEAD, "text-[length:var(--fs-h2)] leading-[1.22] tracking-[-0.008em]", className)} {...props} />
}
export function H3({ className, ...props }: Props<"h3">) {
  return <h3 className={cn(HEAD, "text-[length:var(--fs-h3)] leading-snug font-semibold", className)} {...props} />
}
export function H4({ className, ...props }: Props<"h4">) {
  return <h4 className={cn(HEAD, "text-[length:var(--fs-body)] leading-snug font-semibold", className)} {...props} />
}
export function P({ className, ...props }: Props<"p">) {
  return <p className={cn("text-[length:var(--fs-body)] leading-(--type-leading)", className)} {...props} />
}
/** The one or two sentences under a heading that already answer the question. */
export function Lead({ className, ...props }: Props<"p">) {
  return <p className={cn("text-[length:var(--fs-lead)] leading-[1.5]", className)} {...props} />
}
export function Small({ className, ...props }: Props<"p">) {
  return <p className={cn("text-[length:var(--fs-small)] leading-normal text-muted-foreground", className)} {...props} />
}
/** The name of a part, above it. */
export function Eyebrow({ className, ...props }: Props<"p">) {
  return <p className={cn("font-sans text-[length:var(--fs-eyebrow)] leading-snug font-semibold text-muted-foreground", className)} {...props} />
}
