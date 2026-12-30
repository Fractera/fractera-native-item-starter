import type { NextRequest } from "next/server"

// The owner at this machine's keyboard gets in without login. A trial mode does not prove that the visitor is the owner:
// in it the machine also has a `*.trycloudflare.com` address, so opening by mode would let in anyone with the link.
// 🔒 Measured: from the machine, host is "localhost:24680", no `cf-connecting-ip`, no `cf-ray`.
// Through the tunnel, host is "<name>.trycloudflare.com" and both headers are there: `cloudflared` does not replace `Host`.
// ⚠ The client sends `Host` and can write anything, so there must also be no Cloudflare headers: Cloudflare sets them over the client's own.
// This does not replace authorization: beyond loopback the usual login decides. Development mode has its own bypass (`auth-bypass.ts`).

/** The names the machine calls itself by. The port is cut off before the comparison. */
const LOOPBACK = new Set(["localhost", "127.0.0.1", "::1", "[::1]"])

/**
 * Whether this host name means the machine itself. It takes a bare name, because the browser asks the same (`window.location.hostname`).
 * 🛑 In the browser this is only a sign, not a lock: the client cannot see the Cloudflare headers.
 * The lock stays on the server: `isOwnerAtMachine` below and the guard in `proxy.ts`.
 */
export function isLoopbackHostname(hostname: string): boolean {
  return LOOPBACK.has((hostname ?? "").trim().toLowerCase().replace(/:\d+$/, ""))
}

/**
 * Whether the request came from the machine itself.
 * With no request at all (a server call inside the process) the answer is `false`: no silent rights for a caller of unknown origin.
 */
export function isOwnerAtMachine(req?: NextRequest): boolean {
  if (!req) return false

  // Headers of the Cloudflare network: if there is even one, the request came from outside, and no `Host` can undo that.
  if (req.headers.get("cf-connecting-ip") || req.headers.get("cf-ray")) return false
  // A proxy that a person puts before the app names the original host here. It can also mean "not from the machine".
  const forwarded = req.headers.get("x-forwarded-host")

  const host = (req.headers.get("host") ?? "").trim().toLowerCase()
  const bare = host.replace(/:\d+$/, "")

  if (forwarded) {
    const fwd = forwarded.split(",")[0].trim().toLowerCase().replace(/:\d+$/, "")
    if (!LOOPBACK.has(fwd)) return false
  }

  return LOOPBACK.has(bare)
}
