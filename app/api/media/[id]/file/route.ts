import { dataUrl as nodeDataUrl } from "@/lib/node-services"
// @api give a visitor one picture or file from the storage
import { storeHeaders } from "@/lib/fractera/data-service"
import { NextRequest, NextResponse } from "next/server"

const DATA_URL    = nodeDataUrl() ?? ""
// 🔒 The store key is the node's `DATA_SECRET`, or `ELEMENT_KEY` for a native born on the node (`storeHeaders`, store-key.mjs).
// The storage gives this key the element's own files and the node's public ones, never a private file through a page.
// 🔒 A visitor's cookie is never passed to a store.
// ⚠ With an empty key and the cookie sent instead, a guest's picture got 401, and the image optimizer on top of it gave 400.

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const headers: Record<string, string> = storeHeaders()

  try {
    const res = await fetch(`${DATA_URL}/media/${id}/file`, { headers })
    if (!res.ok) return new NextResponse(null, { status: res.status })

    const contentType = res.headers.get("content-type") ?? "application/octet-stream"
    const buffer = await res.arrayBuffer()
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    })
  } catch (e) {
    return new NextResponse(null, { status: 502 })
  }
}
