import type { NextRequest } from "next/server"
import { shouldBypassAuth } from "@/lib/auth/auth-bypass"
import { isOwnerAtMachine } from "@/lib/auth/owner-at-machine"
import { isTemporaryPublicAddress } from "@/lib/auth/temporary-address"
import { ticketFrom, whoByTicket } from "@/lib/auth/ticket"
import { authUrl } from "@/lib/microservices/urls"

export type AppSession = { userId: string; email: string; roles: string[]; viaMachine?: true }

const architect = (userId: string): AppSession => ({ userId, email: userId, roles: ["architect"], viaMachine: true })

/**
 * Who asks. The owner at this machine and the visitor of a temporary address are the architect (the address is read-only by its doors);
 * everybody else is whom the sign-in element of the node names by the cookie or the ticket. Nobody named: null.
 */
export async function getSession(req?: NextRequest): Promise<AppSession | null> {
  if (shouldBypassAuth()) return architect("demo@local")
  if (isOwnerAtMachine(req)) return architect("owner@machine")
  if (isTemporaryPublicAddress(req)) return architect("owner@temporary")
  const cookie = req?.headers.get("cookie") ?? ""
  const ticket = ticketFrom(cookie)
  const byTicket = ticket ? await whoByTicket(ticket) : null
  if (byTicket) return { userId: byTicket.userId, email: byTicket.email ?? "", roles: byTicket.roles }
  try {
    const res = await fetch(`${authUrl() ?? ""}/api/session`, { headers: { cookie }, cache: "no-store" })
    return res.ok ? ((await res.json()) as AppSession | null) : null
  } catch {
    return null
  }
}
