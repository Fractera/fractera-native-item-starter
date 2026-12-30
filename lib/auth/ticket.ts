import { authUrl as nodeAuthUrl } from "@/lib/node-services"

// The single sign-on ticket: the element's cookie on its own address. Only the node's login center knows who is behind it.
// It is asked over the machine's loopback on every request: a logout at the center kills the ticket on all domains at once.
export const TICKET_COOKIE = "fractera-ticket"

export type TicketWho = { userId: string; email: string | null; roles: string[] }

export function ticketFrom(cookieHeader: string): string | null {
  const m = cookieHeader.match(/(?:^|;\s*)fractera-ticket=([^;]+)/)
  return m ? decodeURIComponent(m[1]) : null
}

export async function whoByTicket(ticket: string): Promise<TicketWho | null> {
  const auth = nodeAuthUrl()
  if (!auth) return null
  try {
    const r = await fetch(`${auth}/api/auth/ticket?t=${encodeURIComponent(ticket)}`, { cache: "no-store", signal: AbortSignal.timeout(5000) })
    return r.ok ? ((await r.json()) as TicketWho) : null
  } catch {
    return null
  }
}
