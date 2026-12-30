// @api take a request for a tool and give the answer
import { NextRequest } from "next/server"
import { refuse, say, stranger } from "@/lib/requests/door"
import { requests } from "@/lib/requests/here"

// THE door of a native element. POST: the envelope → the answer, a refusal, or a number to look at later. GET: the sheet of the tool with its examples. The road — lib/requests/requests.mjs.
export const dynamic = "force-dynamic"

type Ctx = { params: Promise<{ who: string; group: string; tool: string }> }

export async function GET(req: NextRequest, { params }: Ctx) {
  const { who, group, tool } = await params, no = stranger(req, who, { node: true })
  if (no) return no
  const it = requests().contract().groups.find((g) => g.group === group)?.tools.find((t) => t.name === tool)
  return it ? say(200, { ok: true, group, ...it }) : refuse("no_tool", { why: `there is no tool «${group.slice(0, 40)}/${tool.slice(0, 40)}»` })
}

export async function POST(req: NextRequest, { params }: Ctx) {
  const { who, group, tool } = await params, no = stranger(req, who)
  if (no) return no
  const { status, body } = await requests().ask(who, group, tool, await req.json().catch(() => null))
  return say(status, body)
}
