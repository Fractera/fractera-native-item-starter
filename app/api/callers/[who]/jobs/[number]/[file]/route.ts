// @api give an asker one file of its own answer
import { createReadStream, statSync } from "node:fs"
import { Readable } from "node:stream"
import { NextRequest, NextResponse } from "next/server"
import { NO_STORE } from "@/lib/node-key"
import { refuse, stranger } from "@/lib/requests/door"
import { requests } from "@/lib/requests/here"

// A picture, a sound, a film: a file of the answer, given to its asker alone while the words of the request live. It is taken away whole and never shown as a page.
export const dynamic = "force-dynamic"

type Ctx = { params: Promise<{ who: string; number: string; file: string }> }

export async function GET(req: NextRequest, { params }: Ctx) {
  const { who, number, file } = await params, no = stranger(req, who)
  if (no) return no
  const it = requests().fileOf(who, number, file)
  if (!it) return refuse("no_number", { why: "you have no such file: its name stands in «files» of the answer, and it lives a day" })
  return new NextResponse(Readable.toWeb(createReadStream(it.path)) as ReadableStream, {
    headers: { ...NO_STORE, "Content-Type": it.type, "Content-Length": String(statSync(it.path).size), "Content-Disposition": `attachment; filename="${file}"`, "X-Content-Type-Options": "nosniff" },
  })
}
