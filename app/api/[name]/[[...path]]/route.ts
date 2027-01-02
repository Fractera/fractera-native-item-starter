// @api answer at an address that apps knew before the tools
import { NextRequest } from "next/server"
import { ADDRESSES } from "@/own/index.mjs"
import { knock } from "@/lib/requests/addresses.mjs"
import { knocks, refuse, say } from "@/lib/requests/door"
import { requests } from "@/lib/requests/here"

// The addresses of own/addresses, all of them. Every other door under /api has a folder of its own, and that folder goes first.
export const dynamic = "force-dynamic"

type Ctx = { params: Promise<{ name: string; path?: string[] }> }

async function door(req: NextRequest, { params }: Ctx) {
  const who = knocks(req), { name, path = [] } = await params
  if (!who) return refuse("bad_key")
  const text = await req.text()
  let sent: unknown = null
  if (text) try { sent = JSON.parse(text) } catch { return refuse("bad_request", { why: "the body is JSON" }) }
  const { status, body } = await knock(ADDRESSES, requests(), { name, method: req.method, who, said: { query: Object.fromEntries(req.nextUrl.searchParams), body: sent, path } })
  return say(status, body)
}

export async function GET(req: NextRequest, ctx: Ctx) { return door(req, ctx) }
export async function POST(req: NextRequest, ctx: Ctx) { return door(req, ctx) }
export async function PUT(req: NextRequest, ctx: Ctx) { return door(req, ctx) }
export async function PATCH(req: NextRequest, ctx: Ctx) { return door(req, ctx) }
export async function DELETE(req: NextRequest, ctx: Ctx) { return door(req, ctx) }
