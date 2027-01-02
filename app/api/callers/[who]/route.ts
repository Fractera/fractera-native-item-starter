// @api tell an app how much it asked and what that cost
import { NextRequest } from "next/server"
import { noPeriod, period, say, stranger } from "@/lib/requests/door"
import { requests } from "@/lib/requests/here"

// One asker's own total: by groups, by its own matters, the money. `?from&to`. Its own key, or the node's.
export const dynamic = "force-dynamic"

type Ctx = { params: Promise<{ who: string }> }

export async function GET(req: NextRequest, { params }: Ctx) {
  const { who } = await params, no = stranger(req, who, { node: true }), time = period(req)
  if (no) return no
  return time ? say(200, requests().totalsOf(who, time.from, time.to)) : noPeriod()
}
