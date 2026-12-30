import { NextResponse, type NextRequest } from "next/server"
import { shouldBypassAuthEdge } from "@/lib/auth/auth-bypass.edge"
import { isOpenDoor, SESSION_COOKIES } from "@/lib/auth/doors"
import { isOwnerAtMachine } from "@/lib/auth/owner-at-machine"
import { signInRoad } from "@/lib/auth/sign-in-road"
import { isTemporaryPublicAddress } from "@/lib/auth/temporary-address"

// THE GATE. Two jobs: a sign-in address leads to the sign-in element of the node, and a door of `/api` opens to a stranger only when it
// stands in the list of `lib/auth/doors.ts`. The pages are open to everybody and built in advance. An address with a language in front
// (`/en/…`, `/ru/…`) is led to the one without it before this gate, in `next.config.ts`.
export function proxy(request: NextRequest): NextResponse {
  const road = signInRoad(request)
  if (road) return road

  const { pathname } = request.nextUrl
  const trial = pathname.startsWith("/prototypes/") // a design on trial is seen by the architect alone
  if (!trial && (!pathname.startsWith("/api/") || isOpenDoor(pathname))) return NextResponse.next()

  // The owner at this machine, a temporary address (it reads, its doors keep the rest) and development pass without a cookie.
  if (isOwnerAtMachine(request) || isTemporaryPublicAddress(request) || shouldBypassAuthEdge()) return NextResponse.next()
  if (SESSION_COOKIES.some((name) => request.cookies.has(name))) return NextResponse.next()
  return trial ? NextResponse.redirect(new URL("/login", request.url)) : NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}

// Files with an extension and the insides of Next go past the gate.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico|.*\\..*).*)"],
}
