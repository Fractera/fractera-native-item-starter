// @api tell an asker which services its keys open
import { NextRequest } from "next/server"
import { say, stranger } from "@/lib/requests/door"
import { requests } from "@/lib/requests/here"

// Engine by engine: is there a key, who pays, and the window that opens a closed one. Its own key, or the node's.
export const dynamic = "force-dynamic"

type Ctx = { params: Promise<{ who: string }> }

export async function GET(req: NextRequest, { params }: Ctx) {
  const { who } = await params
  return stranger(req, who, { node: true }) ?? say(200, await requests().access(who))
}
