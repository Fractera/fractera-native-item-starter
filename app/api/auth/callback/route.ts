// @api take a sign-in code from the node centre and set a ticket
import { NextRequest, NextResponse } from "next/server"
import { authUrl as nodeAuthUrl } from "@/lib/node-services"
import { TICKET_COOKIE } from "@/lib/auth/ticket"

// The return from the single sign-in centre. The cookie of the node sign-in service does not work on the element's own domain,
// so the centre sends a one-time code here (`?code=`, `?next=` is the path to send the person back to).
// The element's server exchanges the code for a ticket over the machine's loopback (`/api/auth/exchange`, the centre refuses it from outside)
// and sets the ticket as its own cookie. `getSession` then knows the person by the ticket; sign-out at the centre cancels the ticket.
// 🔒 `next` is only a path of this same site (it starts with a single `/`), or the door would become an open redirect.

const MONTH = 30 * 24 * 60 * 60

export async function GET(req: NextRequest) {
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(",")[0].trim()
  const secure = (req.headers.get("x-forwarded-proto") ?? "").startsWith("https") || !/^(localhost|127\.0\.0\.1)(:|$)/.test(host)
  const origin = `${secure ? "https" : "http"}://${host}`
  const raw = req.nextUrl.searchParams.get("next") ?? "/"
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/"
  const back = NextResponse.redirect(new URL(next, origin), 302)
  const code = req.nextUrl.searchParams.get("code") ?? ""
  const auth = nodeAuthUrl()
  if (!code || !auth) return back
  try {
    const r = await fetch(`${auth}/api/auth/exchange`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code, origin }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    })
    if (!r.ok) return back
    const { ticket } = (await r.json()) as { ticket?: string }
    if (typeof ticket === "string" && ticket) {
      back.cookies.set(TICKET_COOKIE, ticket, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: MONTH })
    }
  } catch { /* the centre did not answer: the person returns as a guest and can press "Sign in" again */ }
  return back
}
