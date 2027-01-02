// @api list the tools of one group with their descriptions
import { NextRequest } from "next/server"
import { refuse, say, stranger } from "@/lib/requests/door"
import { requests } from "@/lib/requests/here"

// The tools of one group with their sheets.
export const dynamic = "force-dynamic"

type Ctx = { params: Promise<{ who: string; group: string }> }

export async function GET(req: NextRequest, { params }: Ctx) {
  const { who, group } = await params, no = stranger(req, who, { node: true })
  if (no) return no
  const it = requests().contract().groups.find((g) => g.group === group)
  return it ? say(200, { ok: true, ...it }) : refuse("no_tool", { why: `there is no group «${group.slice(0, 40)}»` })
}
