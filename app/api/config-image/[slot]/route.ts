// @api serve a picture of the settings, for example the logo
import { NextResponse } from "next/server";
import { configImagePair, defaultSlotImage, type ImageSlot } from "@/lib/config-images";
import { getAppConfig } from "@/config/app-config";
import { iconSource, type LogoIconSize, parseLogoIconSlot } from "@/lib/logo-icons";
import { readFile } from "node:fs/promises";
import { join, normalize } from "node:path";
import sharp from "sharp";

// `icon-<size>`: a square PNG cut from the element's own logo for the page head and the manifest
// (`lib/logo-icons.ts`). No logo, or the picture cannot be read → 307 to the shipped icon of that size, so the tab never
// stays empty. Read per request, like every setting: a new logo shows without a rebuild.
const SHIPPED: Record<LogoIconSize, (c: ReturnType<typeof getAppConfig>) => string | null | undefined> = {
  32: (c) => c.icons.icon32,
  48: (c) => c.icons.icon48,
  180: (c) => c.icons.appleTouch,
  192: (c) => c.icons.icon192,
  512: (c) => c.icons.icon512,
};

async function logoBytes(request: Request, logo: string): Promise<Buffer | null> {
  // A file of this element's `public/` is read from disk; an uploaded one (`/api/media/...`) through the same origin.
  if (logo.startsWith("/") && !logo.startsWith("/api/")) {
    const root = join(process.cwd(), "public");
    const file = normalize(join(root, logo));
    if (!file.startsWith(root)) return null;
    try { return await readFile(file); } catch { /* not a public file — try the origin */ }
  }
  try {
    const res = await fetch(new URL(logo, request.url), { cache: "no-store" });
    return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

async function logoIcon(request: Request, size: LogoIconSize): Promise<Response> {
  const cfg = getAppConfig();
  const shipped = SHIPPED[size](cfg);
  const fallback = () =>
    shipped
      ? new NextResponse(null, { status: 307, headers: { Location: shipped, "Cache-Control": "no-store" } })
      : new NextResponse("No icon", { status: 404 });
  const source = iconSource(cfg);
  if (cfg.iconSet || !source) return fallback();
  const src = await logoBytes(request, source);
  if (!src) return fallback();
  try {
    // The apple-touch size gets a white field: iOS draws a transparent icon on black.
    const clear = { r: 0, g: 0, b: 0, alpha: 0 };
    const pad = Math.round(size * (size === 180 ? 0.08 : 0.04));
    const inner = await sharp(src, { density: 384 }).resize(size - pad * 2, size - pad * 2, { fit: "contain", background: clear }).png().toBuffer();
    const png = await sharp({ create: { width: size, height: size, channels: 4, background: size === 180 ? "#ffffff" : clear } })
      .composite([{ input: inner, gravity: "center" }]).png().toBuffer();
    return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=300" } });
  } catch {
    return fallback();
  }
}

// A settings slot picture at a stable address, for Next's error boundaries: client components that cannot read settings or get props.
// The server picks the file on each request: a plain `<img>` works with JavaScript off, and a changed setting needs no rebuild.
// It redirects and does not send bytes: the file is in `public/` (placeholder) or in the store (`/api/media/<id>/file`, the owner's picture).

export const dynamic = "force-dynamic";

const SLOTS = new Set<ImageSlot>(["loading", "notFound", "error500", "homePage"]);

function parseSlot(raw: string): { slot: ImageSlot; tone: "light" | "dark" } | null {
  const at = raw.lastIndexOf("-");
  if (at < 1) return null;
  const slot = raw.slice(0, at) as ImageSlot;
  const tone = raw.slice(at + 1);
  if (!SLOTS.has(slot)) return null;
  if (tone !== "light" && tone !== "dark") return null;
  return { slot, tone };
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slot: string }> },
) {
  const { slot: raw } = await params;
  const iconSize = parseLogoIconSlot(raw);
  if (iconSize) return logoIcon(request, iconSize);
  const parsed = parseSlot(raw);
  if (!parsed) {
    return new NextResponse("Unknown image slot", { status: 404 });
  }

  const { slot, tone } = parsed;
  const pair = configImagePair(slot);

  // Fallback order: the asked tone, the other tone, the starter's default.
  // The last step lets the error page show a picture even when the settings file cannot be read.
  const target =
    pair[tone] ??
    pair[tone === "light" ? "dark" : "light"] ??
    defaultSlotImage(slot, tone);

  if (!target) {
    return new NextResponse("Slot is empty", { status: 404 });
  }

  // 🔒 Keep `Location` relative (RFC 7231 allows it): the browser completes it from the address it really came to.
  // ⚠ Behind nginx, `new URL(target, request.url)` gave `https://localhost:3000/placeholders/...` on the live domain.
  // A check from inside the server does not catch this: localhost:3000 exists there.
  return new NextResponse(null, {
    status: 307,
    headers: {
      Location: target,
      // No cache here, so a new picture shows at once. The target file is cached by its own handler as usual.
      "Cache-Control": "no-store",
    },
  });
}
