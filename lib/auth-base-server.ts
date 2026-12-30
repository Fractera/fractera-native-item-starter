// Where a visitor signs in, as their browser reaches it. It is read from the request, so one build serves a home computer,
// a temporary address and an own domain: an address written in at build time would be old after the first change of the domain.
import { publicAuth } from "@/lib/domain/public-auth.cjs"
import { authUrl } from "@/lib/node-services"

/** The sign-in on the node's own domain, wherever the request came from. */
export function connectedDomainAuthBase(): string | null {
  const p = publicAuth(process.cwd())
  return p ? `https://${p.authHost}` : null
}

/** The same address, only for a request to a name of that domain. A machine's own name and a temporary address get null. */
export function publicAuthBaseFor(host: string | null): string | null {
  const p = host ? publicAuth(process.cwd()) : null
  const name = (host ?? "").split(":")[0].toLowerCase()
  return p && (name === p.zone || name.endsWith(`.${p.zone}`)) ? `https://${p.authHost}` : null
}

/** 🔒 The own domain goes first. The second address is `127.0.0.1:<port>` of the node's machine.
 *  A visitor from the internet finds nothing at that address.
 *  ✗ "Sign in" on a public domain led to 127.0.0.1. */
export function authBaseFromHost(host: string | null): string | null {
  return publicAuthBaseFor(host) ?? authUrl()
}
