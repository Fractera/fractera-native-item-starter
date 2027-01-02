// @api serve the small icon that a browser shows in its tab
// `/favicon.ico`: the settings decide the tab icon, and a change needs no rebuild.
// ✗ Do not add a file `app/favicon.ico`: Next puts its link first in `<head>` with `sizes="any"`, so it beats `/icons/favicon-32.png`.
// Then the owner's logo never shows in the tab.
// 🔒 Keep this route: browsers, search engines and readers ask for `/favicon.ico` with no link, and without it they get 404.
// Order: the owner's mark or logo, then the generated icon set, then the neutral placeholder of the project.

import { getAppConfig } from "@/config/app-config"
import { iconUrl } from "@/config/app-config.defaults"
import { iconSource } from "@/lib/logo-icons"
import { readFile } from "node:fs/promises"
import { join } from "node:path"

// The settings are read on every request, so a new logo needs no rebuild.
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const cfg = getAppConfig()
  // The square mark for icons, when it is set, wins over the wide logo.
  const source = iconSource(cfg) ?? iconUrl(cfg, "favicon_32") ?? iconUrl(cfg, "icon_192")

  if (source) {
    try {
      // Our own address (`/api/media/...` or an uploaded logo) is fetched through the same origin, with no second path to the storage.
      const res = await fetch(new URL(source, request.url), { cache: "no-store" })
      if (res.ok) {
        const body = await res.arrayBuffer()
        return new Response(body, {
          headers: {
            "Content-Type": res.headers.get("content-type") ?? "image/png",
            // A short cache: a visitor does not have to wait a day to see a new icon.
            "Cache-Control": "public, max-age=300",
          },
        })
      }
    } catch {
      /* the storage is not available: the placeholder below is served, an icon is no reason for an error */
    }
  }

  const fallback = await readFile(join(process.cwd(), "public", "icons", "favicon-48.png"))
  return new Response(new Uint8Array(fallback), {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=300" },
  })
}
