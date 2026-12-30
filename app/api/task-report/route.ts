// @api the build's task report for the preview window on this machine
import { NextRequest, NextResponse } from "next/server"
import report from "@/TASK-REPORT.json"

// The task report of this build, for the preview window.
// 🔒 The report is built in (import of `TASK-REPORT.json`): a preview is the build of one commit, so the report is that commit's.
// Reading it from disk would lie: the built Next server changes its working folder to the build folder.
// 🔒 This machine only: the Host is 127.0.0.1, localhost or [::1], with no Cloudflare header. On the live site the answer is 404.
// The page address holds only `?report=<commit>`, never the text of the report.
export const dynamic = "force-dynamic"

export function GET(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").replace(/:\d+$/, "")
  const local = (host === "127.0.0.1" || host === "localhost" || host === "[::1]") && !req.headers.get("cf-connecting-ip")
  if (!local) return NextResponse.json({ ok: false }, { status: 404 })
  const r = report as { task?: string; done?: string[]; check?: string[]; path?: string; anchor?: string }
  if (!r.task) return NextResponse.json({ ok: true, report: null }, { headers: { "Cache-Control": "no-store" } })
  return NextResponse.json({ ok: true, report: r }, { headers: { "Cache-Control": "no-store" } })
}
