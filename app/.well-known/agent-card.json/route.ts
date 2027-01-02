// @api say to other agents what this element is and where it answers
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { NextRequest, NextResponse } from "next/server"
import { elementRoot } from "@/lib/element-root"
import { hiddenFrom } from "@/lib/a2a/boundary"
import { cardJson } from "@/lib/a2a/card"

const EXT = "https://fractera.ai/a2a/ext/node/v1"

// Is Telegram of this element connected: a token and at least one allowed user in its own bot folder `SERVICE_DATA_DIR/channel/telegram`.
// The core checks the same folder for the registry.
function telegramConnected(): boolean {
  const dir = process.env.SERVICE_DATA_DIR?.trim()
  if (!dir) return false
  try {
    const env = readFileSync(join(dir, "channel", "telegram", ".env"), "utf8")
    // ✗ Keep the backslash in `\S+`: with `=S+` a token of digits never matches, and the card always says that Telegram is not connected.
    const token = /^TELEGRAM_BOT_TOKEN=\S+/m.test(env)
    const access = JSON.parse(readFileSync(join(dir, "channel", "telegram", "access.json"), "utf8")) as { allowFrom?: unknown }
    return token && Array.isArray(access.allowFrom) && access.allowFrom.length > 0
  } catch {
    return false
  }
}

// The A2A card of the element, at the discovery address of the A2A v1.0 specification (`/.well-known/agent-card.json`).
// Source: `OWN-SERVICE-PROPS/A2A-CARD.json` plus name, description, version from the passport, read per request: edits need no build.
// `supportedInterfaces` holds only real A2A endpoints: `a2aEndpoint` of the extension (JSON-RPC, v1.0) on the host that asked for the card.
// The element's own doors are in the extension `https://fractera.ai/a2a/ext/node/v1` (the node standard: lib/a2a/STANDARD.md in the core).
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  // The node boundary: the card of an internal element is not given outside, and 404 does not reveal that the element exists.
  if (hiddenFrom(req.headers)) return NextResponse.json({ error: "not-found" }, { status: 404 })
  try {
    // The card is the standard body (A2A-CARD.json) plus name, description and version from the passport: the shared function in lib/a2a/card.ts.
    const card = cardJson() as any
    if (!card) return NextResponse.json({ error: "no-card" }, { status: 404 })
    const endpoint = card.capabilities?.extensions?.find((e: { uri?: string }) => e.uri === EXT)?.params?.a2aEndpoint
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host")
    const proto = req.headers.get("x-forwarded-proto") ?? new URL(req.url).protocol.replace(":", "")
    const supportedInterfaces = typeof endpoint === "string" && host ? [{ url: `${proto}://${host}${endpoint}`, protocolBinding: "JSONRPC", protocolVersion: "1.0" }] : []
    const extensions = (card.capabilities?.extensions ?? []).map((e: { uri?: string; params?: Record<string, unknown> }) =>
      e.uri === EXT ? { ...e, params: { ...(e.params ?? {}), telegram: { connected: telegramConnected() } } } : e)
    // The optional A2A v1.0 fields `documentationUrl` and `iconUrl`, on the same host as the endpoint.
    // The documentation for agents is `llms.txt` of the site, the icon is the site icon.
    const origin = host ? `${proto}://${host}` : ""
    const links = origin ? { documentationUrl: `${origin}/llms.txt`, iconUrl: `${origin}/icons/icon-512.png` } : {}
    return NextResponse.json({ ...card, ...links, capabilities: { ...card.capabilities, extensions }, supportedInterfaces }, { headers: { "Access-Control-Allow-Origin": "*" } })
  } catch {
    return NextResponse.json({ error: "no-passport" }, { status: 404 })
  }
}
