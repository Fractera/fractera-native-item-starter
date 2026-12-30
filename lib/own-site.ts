import { readFileSync } from "fs"
import { basename, join } from "path"

// The element's own address. The node writes it to `SERVICE_DATA_DIR/domain.json`, field `url`, when the element gets its own main address.
// The element reads it on every request, with no rebuild. No file or field: the address comes from `subdomainUrl`, else the project settings.

/**
 * The origin of the core of this node (`https://architect.<zone>`) from the node's domain file, or `null` for a node without its own domain.
 * An element with its own main address lives in a zone foreign to the core, so it trusts the core by this exact address, not by the zone.
 */
export function nodeCoreOrigin(): string | null {
  const file = process.env.NODE_DOMAIN_FILE?.trim()
  if (!file) return null
  try {
    const h = (JSON.parse(readFileSync(file, "utf8")) as { architectHostname?: unknown }).architectHostname
    return typeof h === "string" && /^[a-z0-9.-]+$/.test(h) ? `https://${h}` : null
  } catch {
    return null
  }
}

// The element's links with the node. The core's "Settings" of the element switch them, the node writes `SERVICE_DATA_DIR/links.json` (`{ config }`).
// No file or key: the link is on. CONFIG off: the copy of the project settings is not applied over the element's own files and is not fetched.
export type LinkKind = "config"

export function linkOn(kind: LinkKind): boolean {
  const dir = process.env.SERVICE_DATA_DIR?.trim()
  if (!dir) return true
  try {
    return (JSON.parse(readFileSync(join(dir, "links.json"), "utf8")) as Record<string, unknown>)[kind] !== false
  } catch {
    return true
  }
}

// 🔒 Without `domain.json` the address is the element's subdomain in the node's zone, not the project `url`, which is the root's address.
// ⚠ With the root's address, the sitemap, robots and canonical of an element on `shop.<zone>` point to `<zone>`.
// The rule is the node's (`app/api/node/preview-url`): `<address>.<zone>`, where the address is from `address.json` (a rename), else the id.
// The id is the name of the data folder. A node without its own domain gives `null`, and the project `url` stays.
function subdomainUrl(dir: string): string | null {
  const file = process.env.NODE_DOMAIN_FILE?.trim()
  if (!file) return null
  let zone: unknown
  try { zone = (JSON.parse(readFileSync(file, "utf8")) as { zone?: unknown }).zone } catch { return null }
  if (typeof zone !== "string" || !/^[a-z0-9.-]+$/.test(zone)) return null
  let address: unknown = basename(dir.replace(/[\\/]+$/, ""))
  try {
    const a = (JSON.parse(readFileSync(join(dir, "address.json"), "utf8")) as { address?: unknown }).address
    if (typeof a === "string") address = a
  } catch { /* the address was not changed: the id */ }
  return typeof address === "string" && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(address) ? `https://${address}.${zone}` : null
}

export function ownSiteUrl(): string | null {
  const dir = process.env.SERVICE_DATA_DIR?.trim()
  if (!dir) return null
  try {
    const url = (JSON.parse(readFileSync(join(dir, "domain.json"), "utf8")) as { url?: unknown }).url
    if (typeof url === "string" && /^https:\/\/[a-z0-9.-]+$/.test(url)) return url
  } catch { /* no own domain */ }
  return subdomainUrl(dir)
}
