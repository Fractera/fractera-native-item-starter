import { readFileSync } from "node:fs"
import { pictures } from "@/lib/site/pages.mjs"

// The pictures of the pages lie beside the pages: `guide/pictures/` and `own/guide/pictures/` answer here under one address.
export const dynamic = "force-static"
export const dynamicParams = true // `false` loses the page at the first redraw: lib/site/addresses.mjs
export const generateStaticParams = () => [...pictures().keys()].map((name) => ({ file: name.split("/") }))
const TYPES: Record<string, string> = { png: "image/png", webp: "image/webp", jpg: "image/jpeg", svg: "image/svg+xml" }

export async function GET(_: Request, { params }: { params: Promise<{ file: string[] }> }) {
  const name = (await params).file.join("/"), file = pictures().get(name)
  if (!file) return new Response("There is no such picture", { status: 404 })
  return new Response(new Uint8Array(readFileSync(file)), { headers: { "Content-Type": TYPES[name.split(".").pop() ?? ""] ?? "application/octet-stream", "Cache-Control": "public, max-age=3600" } })
}
