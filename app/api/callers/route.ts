// @api tell the node what everybody asked and what it cost
import { NextRequest } from "next/server"
import { knocks, noPeriod, period, refuse, say } from "@/lib/requests/door"
import { requests } from "@/lib/requests/here"

// The total of this element: who asked, what for, how it ended, the money. `?from&to`. The node's key alone.
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  const me = knocks(req), time = period(req)
  if (!me) return refuse("bad_key")
  if (me !== "node") return refuse("not_yours", { why: `the total of everybody is the node's; yours is GET /api/callers/${me}` })
  return time ? say(200, requests().totals(time.from, time.to)) : noPeriod()
}
