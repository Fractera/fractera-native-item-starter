import { NextResponse, type NextRequest } from "next/server"
import { getSession } from "./get-session"

/** The lock of a door: null opens it, a refusal is returned as it is. */
export async function requireRoles(req: NextRequest, allowed: readonly string[]): Promise<NextResponse | null> {
  const session = await getSession(req)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (session.roles?.some((r) => allowed.includes(r))) return null
  return NextResponse.json({ error: "Forbidden", requires: allowed }, { status: 403 })
}
