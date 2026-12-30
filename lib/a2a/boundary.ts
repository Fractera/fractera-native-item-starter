import { readFileSync } from "node:fs"
import { join } from "node:path"
import { elementRoot } from "@/lib/element-root"

// The node boundary for A2A. The card extension `visibility` is `network` (outsiders see the card and the endpoint) or `node` (neighbours only).
// A `node` element acts as absent to a request from the Cloudflare tunnel: the card gives 404, a call gives HTTP 403.
// A2A §3.3.2: «MUST NOT reveal the existence of resources the client is not authorized to access».
// Neighbours call over the loopback of the machine (`127.0.0.1`/`localhost`), so their requests carry no tunnel headers.

/** Did the request come from outside the node: through the Cloudflare tunnel or to a non-loopback host. */
export function fromOutside(headers: Headers): boolean {
  if (headers.get("cf-connecting-ip") || headers.get("cf-ray")) return true
  const host = (headers.get("x-forwarded-host") ?? headers.get("host") ?? "").split(":")[0].toLowerCase()
  return !(host === "127.0.0.1" || host === "localhost" || host === "[::1]" || host === "::1")
}

/** The element's visibility from its card. No record means `node` (closed by default). */
export function visibility(): "node" | "network" {
  // Visibility is a field of the passport in OWN-SERVICE-PROPS/.
  try {
    const own = JSON.parse(readFileSync(join(/*turbopackIgnore: true*/ elementRoot(), "OWN-SERVICE-PROPS", "OWN-SERVICE-PROPS.json"), "utf8"))
    if (own?.visibility === "network" || own?.visibility === "node") return own.visibility
  } catch { /* no passport: closed */ }
  return "node"
}

/** Is the element closed to this request. */
export function hiddenFrom(headers: Headers): boolean {
  return visibility() === "node" && fromOutside(headers)
}
