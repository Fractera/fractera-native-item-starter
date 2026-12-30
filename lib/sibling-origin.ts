import type { NextRequest } from "next/server"
import { nodeCoreOrigin } from "@/lib/own-site"

// The "own" origin for the doors that the node's neighbour elements call from the browser. Without CORS headers the browser hides the answer.
// An element's header (`<id>.<zone>`) asks the site `/api/me`. The core (`architect.<zone>`) calls `/api/revalidate` to redraw pages.
// Own is `https` in the same zone as the address of this request. The zone is taken from the request.
// On the node's machine (a request to `localhost` / `127.0.0.1`) own is `localhost` on any port: the core and elements use neighbour ports.
// A foreign domain never gets the headers.

const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"])

/** The zone of an address: `blocks.example.com` → `example.com`; `example.com` → `example.com`. */
function zoneOf(host: string): string {
  const labels = host.split(".")
  return labels.length > 2 ? labels.slice(1).join(".") : host
}

export function siblingOrigin(req: NextRequest): string | null {
  const origin = req.headers.get("origin")
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(":")[0].trim().toLowerCase()
  if (!origin || !host) return null
  let url: URL
  try { url = new URL(origin) } catch { return null }
  if (LOCAL.has(host)) return LOCAL.has(url.hostname) ? url.origin : null
  if (url.protocol !== "https:") return null
  // The core of this node is own on any main address of the element: a custom domain is a foreign zone for the core.
  if (url.origin === nodeCoreOrigin()) return url.origin
  const zone = zoneOf(host)
  return url.hostname === zone || url.hostname.endsWith(`.${zone}`) ? url.origin : null
}

/** CORS headers for an own origin. `Vary: Origin` always, so a cache never gives a stranger our own answer. */
export function withSiblingCors<T extends Response>(req: NextRequest, res: T): T {
  res.headers.set("Vary", "Origin")
  const origin = siblingOrigin(req)
  if (origin) {
    res.headers.set("Access-Control-Allow-Origin", origin)
    res.headers.set("Access-Control-Allow-Credentials", "true")
  }
  return res
}
