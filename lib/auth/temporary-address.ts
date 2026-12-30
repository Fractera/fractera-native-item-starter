import type { NextRequest } from "next/server"

// THE TEMPORARY ADDRESS OF A NODE. A node without its own domain answers at a random name of Cloudflare's quick tunnels. There is no
// sign-in there, so whoever holds the link may look at the pages of the node and change nothing. The price is known and accepted: the
// name is random, lives for hours and is not indexed. A node's own domain never falls under this rule: there the lock is real.

/** The domains Cloudflare gives to quick tunnels: these exactly, compared by the end of the name. */
export const TEMPORARY_SUFFIXES = [".trycloudflare.com"]

/** Does this host name belong to a quick tunnel? Safe for a browser too: the request below is a type and leaves no code. */
export function isTemporaryHostname(hostname: string): boolean {
  const bare = (hostname ?? "").trim().toLowerCase().replace(/:\d+$/, "")
  return TEMPORARY_SUFFIXES.some((suffix) => bare.endsWith(suffix))
}

/** Did this request come to the node's temporary public address? No request (a call inside the process) means no. */
export function isTemporaryPublicAddress(req?: NextRequest): boolean {
  if (!req) return false
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || ""
  return isTemporaryHostname(host)
}
