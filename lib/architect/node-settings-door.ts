import "server-only"
import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { signalKeyOk } from "@/lib/settings-listener"

// The settings doors for the core, a remote control of this element's settings: shared helpers.
// The doors `app/api/settings/{design,app,features,brief}` give values and field declarations (JSON Schema of the element) and accept a patch.
// 🔒 A key, not a role: the core comes without a visitor's session. The installer puts `SETTINGS_SECRET` at both ends. No key means closed.
// 🔒 After a write the pages are redrawn without a build: settings are read at render time (`config/*-config.ts`).

export const NO_STORE = { "Cache-Control": "no-store" }

export const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: NO_STORE })

/** 401 without the node's key; `null` means the key is right. */
export function keyDenied(req: NextRequest): NextResponse | null {
  return signalKeyOk(req.headers.get("x-settings-key")) ? null : reply({ ok: false, reason: "bad-key" }, 401)
}

/** The request body, or `undefined` when it is not JSON. */
export async function bodyOf(req: NextRequest): Promise<unknown> {
  try { return await req.json() } catch { return undefined }
}

/** Redraw the built pages and the shell after a settings write. */
export function repaint(): void {
  revalidatePath("/", "layout")
  revalidatePath("/[lang]", "layout")
  revalidatePath("/api/shell/[lang]", "page")
  revalidatePath("/api/menu/[lang]", "page")
}
