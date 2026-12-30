// @api the architect gets a design prototype screenshot for its preview
import { NextRequest, NextResponse } from "next/server"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { getSession } from "@/lib/auth/get-session"
import { prototypeDir } from "@/lib/prototypes"

// A design prototype screenshot: `prototypes/_pages/<id>/shots/{desktop,mobile}.png`.
// The element's agent puts the files there after generation. The core reads them from disk, and this door gives them to the prototype list.
// 🔒 Architect only: a screenshot shows the look before the architect has chosen it.
// 🔒 The id is checked before it becomes a path (`prototypeDir`), and the kind is one of two words. Otherwise 404.
export const dynamic = "force-dynamic"
const KINDS = new Set(["desktop", "mobile"])

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const s = await getSession(req)
  if (!s) return NextResponse.json({ ok: false }, { status: 401 })
  if (!s.roles?.includes("architect")) return NextResponse.json({ ok: false }, { status: 403 })
  const { id } = await ctx.params
  const kind = req.nextUrl.searchParams.get("kind") ?? "desktop"
  const dir = prototypeDir(id)
  if (!dir || !KINDS.has(kind)) return NextResponse.json({ ok: false }, { status: 404 })
  try {
    const png = await readFile(join(dir, "shots", `${kind}.png`))
    return new NextResponse(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "private, no-store" } })
  } catch {
    return NextResponse.json({ ok: false }, { status: 404 })
  }
}
