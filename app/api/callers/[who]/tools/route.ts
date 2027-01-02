// @api list the groups of tools that an app can use
import { NextRequest } from "next/server"
import { say, stranger } from "@/lib/requests/door"
import { requests } from "@/lib/requests/here"

// The groups and how many tools each has. The sheets are one step deeper.
export const dynamic = "force-dynamic"

type Ctx = { params: Promise<{ who: string }> }

export async function GET(req: NextRequest, { params }: Ctx) {
  const { who } = await params
  return stranger(req, who, { node: true }) ?? say(200, { ok: true, groups: requests().contract().groups.map(({ group, what, tools }) => ({ group, what, tools: tools.length })) })
}
