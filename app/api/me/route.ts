// @api tell the browser who is signed in and with which roles
import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth/get-session"
import { withSiblingCors } from "@/lib/sibling-origin"

// 🔒 The node's neighbour elements read this answer: the header on `<id>.<zone>` asks this door from the browser, as it has none of its own.
// Who counts as a neighbour is set in `lib/sibling-origin.ts` (one rule for all such doors).
export async function GET(req: NextRequest) {
  const session = await getSession(req)
  if (!session) return withSiblingCors(req, NextResponse.json({ error: "Unauthorized" }, { status: 401 }))
  return withSiblingCors(req, NextResponse.json(session))
}
