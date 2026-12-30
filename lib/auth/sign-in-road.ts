import { NextResponse, type NextRequest } from "next/server"
import { authBaseFromHost, connectedDomainAuthBase, publicAuthBaseFor } from "@/lib/auth-base-server"
import { isOwnerAtMachine } from "@/lib/auth/owner-at-machine"
import { isTemporaryPublicAddress } from "@/lib/auth/temporary-address"
import { TICKET_COOKIE } from "@/lib/auth/ticket"
import { authUrl } from "@/lib/node-services"

// THE ROAD TO THE SIGN-IN. A native element has no form of its own: `/login`, `/register` and `/logout` lead to the sign-in element of the
// node and back. That form speaks the language of the person's browser; this element speaks English alone.
const FORMS = new Set(["/login", "/register", "/logout"])

const first = (v: string | null) => (v ?? "").split(",")[0].trim()

/** A temporary address has no sign-in: the refusal says why and what to do, or it reads as a broken site. */
const NO_SIGN_IN_HERE = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>There is no sign-in on a temporary address</title><body style="font:16px/1.6 system-ui;max-width:32rem;margin:15vh auto;padding:0 1.5rem">
<h1 style="font-size:1.5rem">There is no sign-in on a temporary address</h1><p>This address lives for a few hours and belongs to nobody, so
nobody can sign in here. The node gets its sign-in with its own domain: the architect connects it in the core, on the page of domains.</p>
<p><a href="/">Back to the site</a></p></body></html>`

/** Where a sign-in address leads, or null when this is not one. */
export function signInRoad(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl
  if (!FORMS.has(pathname)) return null
  if (isTemporaryPublicAddress(request)) {
    return new NextResponse(NO_SIGN_IN_HERE, { status: 404, headers: { "content-type": "text/html; charset=utf-8" } })
  }
  const host = first(request.headers.get("x-forwarded-host")) || first(request.headers.get("host"))
  const proto = first(request.headers.get("x-forwarded-proto")) || request.nextUrl.protocol.replace(":", "")
  const here = host.split(":")[0].toLowerCase()
  const query = new URLSearchParams(search)
  const center = connectedDomainAuthBase()

  // The owner at this machine's keyboard: the domain's sign-in when there is a domain, else the port of the sign-in element. The name of
  // the host is kept: a cookie knows names and does not know ports.
  if (isOwnerAtMachine(request)) {
    const own = authUrl()
    if (center) return NextResponse.redirect(`${center}${pathname}${search}`)
    if (!own) return new NextResponse(null, { status: 404 })
    return NextResponse.redirect(`${proto}://${here || "localhost"}:${new URL(own).port}${pathname}${search}`)
  }

  // The element stands on a domain of its own: a cookie of the node's zone does not reach it, so the node's centre gives it a ticket.
  const zone = center ? new URL(center).hostname.replace(/^auth\./, "") : ""
  if (center && here && here !== zone && !here.endsWith(`.${zone}`) && !/^[\d.]+$/.test(here)) {
    if (pathname === "/logout") {
      const out = NextResponse.redirect(`${center}/logout?redirectUrl=${encodeURIComponent(`https://${here}/`)}`)
      out.cookies.set(TICKET_COOKIE, "", { path: "/", maxAge: 0, httpOnly: true, secure: true, sameSite: "lax" })
      return out
    }
    const back = `https://${here}/api/auth/callback?next=${encodeURIComponent("/")}`
    return NextResponse.redirect(`${center}/api/auth/sso?return=${encodeURIComponent(back)}&requireRole=${encodeURIComponent(query.get("requireRole") ?? "user")}`)
  }

  // The sign-in service cannot guess where to bring the person back: the address goes with them.
  if (pathname === "/logout") {
    if (host && !query.has("redirectUrl")) query.set("redirectUrl", `${proto === "https" ? "https" : "http"}://${host}/`)
  } else if (host && publicAuthBaseFor(host) && !query.has("callbackUrl")) {
    query.set("callbackUrl", `https://${host}/`)
    if (!query.has("requireRole")) query.set("requireRole", "user")
  }
  const tail = query.toString()
  const base = authBaseFromHost(host || null)
  return base ? NextResponse.redirect(`${base}${pathname}${tail ? `?${tail}` : ""}`) : new NextResponse(null, { status: 404 })
}
