// @api tell a neighbour everything this element can do
import { NextRequest } from "next/server"
import { knocks, refuse, say } from "@/lib/requests/door"
import { requests } from "@/lib/requests/here"

// The version, the groups, the sheets of the tools with examples, the engines with their prices, the events, the dictionary of refusals. Any key of this node.
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  return knocks(req) ? say(200, requests().contract()) : refuse("bad_key")
}
