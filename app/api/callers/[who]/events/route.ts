// @api keep what an asker wants to be told first
import { NextRequest } from "next/server"
import { say, stranger } from "@/lib/requests/door"
import { requests } from "@/lib/requests/here"

// POST { want, door }: which events, at which door of the asker. GET `?after=<id>`: what came, for whoever slept. Its own key alone.
export const dynamic = "force-dynamic"

type Ctx = { params: Promise<{ who: string }> }

export async function GET(req: NextRequest, { params }: Ctx) {
  const { who } = await params, no = stranger(req, who)
  if (no) return no
  const after = req.nextUrl.searchParams.get("after")
  return say(200, after === null ? requests().wanted(who) : requests().came(who, Number(after) || 0))
}

export async function POST(req: NextRequest, { params }: Ctx) {
  const { who } = await params, no = stranger(req, who)
  if (no) return no
  const { status, body } = requests().want(who, await req.json().catch(() => null))
  return say(status, body)
}
