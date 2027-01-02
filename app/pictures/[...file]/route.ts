// @api serve a picture that stands on a page of the guide
import { readFileSync, statSync } from "node:fs"
import { sitePictures } from "@/lib/site/pages.mjs"

// The pictures of the pages lie beside the pages: `guide/pictures/` and `own/guide/pictures/` answer here under one address.
// Read from the disk at every request and kept nowhere: a picture put into the folder is on the site at once, and a made-up name leaves no
// file behind. The browser keeps its copy and asks by the mark of the file whether it is still the same.
export const dynamic = "force-dynamic"
const TYPES: Record<string, string> = { png: "image/png", webp: "image/webp", jpg: "image/jpeg", svg: "image/svg+xml" }

export async function GET(request: Request, { params }: { params: Promise<{ file: string[] }> }) {
  const name = (await params).file.join("/"), file = sitePictures().get(name)
  if (!file) return new Response("There is no such picture", { status: 404 })
  const { mtimeMs, size } = statSync(file), mark = `"${Math.round(mtimeMs).toString(36)}-${size.toString(36)}"`
  const headers = { "Content-Type": TYPES[name.split(".").pop() ?? ""] ?? "application/octet-stream", "Cache-Control": "public, no-cache", ETag: mark }
  if (request.headers.get("if-none-match")?.includes(mark)) return new Response(null, { status: 304, headers })
  return new Response(new Uint8Array(readFileSync(file)), { headers })
}
