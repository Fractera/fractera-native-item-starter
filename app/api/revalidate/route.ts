// @api redraw the pages of this element at once after a change
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/get-session";
import { withSiblingCors } from "@/lib/sibling-origin";

// Redraw the pages now: they are static and refresh every five minutes. This door drops their cache, so the next visit draws the new version.
// 🔒 Caller 1: `REVALIDATE_SECRET` in `Authorization: Bearer …`, used by the agent (`npm run pages:refresh`) and the node's services.
// 🔒 Caller 2: an architect or admin session, used by the refresh button in the core's Preview (`architect.<zone>`), with CORS for its origin.
// No sign-in gives 401, a wrong role gives 403. The owner on this machine passes as architect (get-session).
// 🛑 The key never comes in the address: it would stay in history, logs and `Referer`.

// Read at call time, so a new key in the element's .env.local is live without a deploy (lib/live-env.mjs).
const secret = () => process.env.REVALIDATE_SECRET ?? "";
const ROLES = new Set(["architect", "admin"]);

async function allowed(req: NextRequest): Promise<200 | 401 | 403> {
  const auth = req.headers.get("authorization") ?? "";
  const SECRET = secret();
  if (SECRET && auth === `Bearer ${SECRET}`) return 200;
  const session = await getSession(req);
  if (!session) return 401;
  return session.roles?.some((r) => ROLES.has(r)) ? 200 : 403;
}

export async function POST(req: NextRequest) {
  const status = await allowed(req);
  if (status !== 200) {
    return withSiblingCors(req, NextResponse.json({ error: status === 401 ? "Unauthorized" : "Forbidden" }, { status }));
  }
  // The whole site: all pages and the root files (manifest, robots, sitemap, llms.txt).
  revalidatePath("/", "layout");
  return withSiblingCors(req, NextResponse.json({ ok: true, revalidated: ["/"], ts: Date.now() }));
}
