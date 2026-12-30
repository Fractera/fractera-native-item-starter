import { dataUrl as nodeDataUrl } from "@/lib/node-services"
// @api stream one generated application icon from its set
import { storeHeaders } from "@/lib/fractera/data-service"
import { NextRequest, NextResponse } from "next/server"

// Serve one file from a generated PWA/favicon icon set (favicon.ico, icon-192.png, ...).
// Proxies the Data/Media service GET /media/icons/:setId/file/:name, mirroring
// /api/media/[id]/file so the manifest and <head> icon links resolve through the app.
const DATA_URL    = nodeDataUrl() ?? ""
// 🔒 The store key is the node's `DATA_SECRET`, or `ELEMENT_KEY` for a native born on the node (`storeHeaders`, store-key.mjs).
// The storage gives this key the element's own files and the node's public ones, never a private file through a page.
// 🔒 A visitor's cookie is never passed to a store.
// ⚠ With an empty key and the cookie sent instead, a guest's picture got 401, and the image optimizer on top of it gave 400.

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ setId: string; name: string }> }
) {
  const { setId, name } = await params

  const headers: Record<string, string> = storeHeaders()

  try {
    const res = await fetch(
      `${DATA_URL}/media/icons/${encodeURIComponent(setId)}/file/${encodeURIComponent(name)}`,
      { headers }
    )
    if (!res.ok) return new NextResponse(null, { status: res.status })

    const contentType = res.headers.get("content-type") ?? "application/octet-stream"
    const buffer = await res.arrayBuffer()
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": contentType,
        // Icon sets can be regenerated under a new setId, so the URL changes on change —
        // a long cache is safe (mirrors the Data service's own icon cache window).
        "Cache-Control": "public, max-age=3600",
      },
    })
  } catch {
    return new NextResponse(null, { status: 502 })
  }
}
