// @api tell an app what is new since the version it knows
import { NextRequest } from "next/server"
import { newer } from "@/lib/own/read.mjs"
import { knocks, refuse, say } from "@/lib/requests/door"
import { requests } from "@/lib/requests/here"

// `?since=1.0.0`: the versions after it, the newest first, each with what is new and the numbers of the tools that changed. Any key of this node.
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  if (!knocks(req)) return refuse("bad_key")
  const since = req.nextUrl.searchParams.get("since") ?? "0.0.0", all = requests().versions()
  if (!/^\d+\.\d+\.\d+$/.test(since)) return refuse("bad_request", { why: "since: a version, 1.0.0" })
  return say(200, { ok: true, since, version: all[0]?.version ?? "0.0.0", changes: all.filter((v: { version: string }) => newer(v.version, since) > 0) })
}
