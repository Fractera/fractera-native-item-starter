// @api tell the browser the address of the node this element belongs to
import { NextResponse } from "next/server"
import { nodeCoreOrigin } from "@/lib/own-site"

// The origin of this node's core. The highlight island takes Preview commands only from its own side.
// On a subdomain the core is in the same zone, but on the element's own domain it is in another one.
// The server knows the exact address (the node's domain file), so the browser asks here and the build does not bake it in.
// The core's address is public: there is no secret here.
export const dynamic = "force-dynamic"

export async function GET() {
  return NextResponse.json({ origin: nodeCoreOrigin() }, { headers: { "Cache-Control": "no-store" } })
}
