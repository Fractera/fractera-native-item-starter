// @api take the CONFIG signal that settings changed and refresh pages
// POST /api/settings/changed: CONFIG says "new version", or the node says "redraw" (element catalogue, end of install).
// The node key comes in `X-Settings-Key`. The settings are fetched over MCP (`lib/settings-listener.ts`).
// Built pages are redrawn without a rebuild (`revalidatePath`) and stay static. The element's look is in its own DESIGN-CONFIG.
import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { onSettingsSignal, signalKeyOk, subscribeToConfig } from "@/lib/settings-listener"
import { ownId } from "@/lib/own-id"

export const dynamic = "force-dynamic"

export async function POST(req: NextRequest) {
  if (!signalKeyOk(req.headers.get("x-settings-key"))) return NextResponse.json({ ok: false, reason: "bad-key" }, { status: 401 })

  const settings = await onSettingsSignal()
  if (!settings.ok && settings.reason !== "no-config-element") console.warn(`[settings] signal: settings not received, ${settings.reason}`)

  // A signal with the node key is also a reason to subscribe again: the core calls this door on every element after an install.
  // ⚠ Measured: root, design, graph, cache, memory, stripe started while CONFIG restarted in `node:update`, and their subscription failed.
  // There are no retries, so CONFIG changes did not reach them. A subscription with the same name replaces the old record.
  const who = ownId()
  if (who) {
    const sub = await subscribeToConfig(who)
    if (!sub.ok && sub.reason !== "no-config-element") console.warn(`[settings] signal: subscription failed, ${sub.reason}`)
  }

  // Redraw on any signal with the key: the built pages could be made from other files.
  revalidatePath("/", "layout")
  console.log(`[settings] signal: settings ${settings.ok ? (settings.changed ? `new copy ${settings.version}` : "up to date") : "unavailable"}, pages redrawn`)
  return NextResponse.json({ ok: settings.ok, settings })
}
