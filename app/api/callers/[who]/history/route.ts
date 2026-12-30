// @api give an asker the list of its own requests
import { NextRequest } from "next/server"
import { noPeriod, period, say, stranger } from "@/lib/requests/door"
import { requests } from "@/lib/requests/here"

// The requests of one asker, the newest first, without a word of them; `look` leads to the words while they live. `?from&to&limit`. Its own key alone.
export const dynamic = "force-dynamic"

type Ctx = { params: Promise<{ who: string }> }

export async function GET(req: NextRequest, { params }: Ctx) {
  const { who } = await params, no = stranger(req, who), time = period(req)
  if (no) return no
  const limit = Math.min(1000, Math.max(1, Number(req.nextUrl.searchParams.get("limit")) || 100))
  return time ? say(200, requests().history(who, { ...time, limit })) : noPeriod()
}
