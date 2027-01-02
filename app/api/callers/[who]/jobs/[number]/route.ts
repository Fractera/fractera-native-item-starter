// @api show an app where its long work stands, or stop it
import { NextRequest } from "next/server"
import { say, stranger } from "@/lib/requests/door"
import { requests } from "@/lib/requests/here"

// GET: the same answer the door would have given, or where the work stands. DELETE: the asker stops it. Its own key alone.
export const dynamic = "force-dynamic"

type Ctx = { params: Promise<{ who: string; number: string }> }

export async function GET(req: NextRequest, { params }: Ctx) {
  const { who, number } = await params, no = stranger(req, who)
  if (no) return no
  const { status, body } = requests().look(who, number)
  return say(status, body)
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const { who, number } = await params, no = stranger(req, who)
  if (no) return no
  const { status, body } = requests().stop(who, number)
  return say(status, body)
}
