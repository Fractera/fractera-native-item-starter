import { NextRequest, NextResponse } from "next/server"
import { nodeCaller, NO_STORE } from "@/lib/node-key"
import { callerName } from "./keys.mjs"
import { REFUSALS, refusal } from "./refusals.mjs"

// WHAT EVERY DOOR DOES FIRST (core step 1038): the address says who asks, the key proves it. A door has no other rule of its own.
export const say = (status: number, body: unknown) => NextResponse.json(body, { status, headers: NO_STORE })
export const refuse = (code: string, more: Parameters<typeof refusal>[1] = {}) => say(REFUSALS[code].status, { ok: false, refusal: refusal(code, more) })

/** Whose key came: an element's id, `node` for the core, null for a stranger. */
export const knocks = (req: NextRequest): string | null => callerName(nodeCaller(req.headers.get("x-node-key")))

/** The refusal for whoever is not the one the address names; null — come in. `node`: the core may look here too, and it never asks in somebody's name. */
export function stranger(req: NextRequest, who: string, { node = false } = {}): NextResponse | null {
  const me = knocks(req)
  if (!me) return refuse("bad_key")
  return me === who || (node && me === "node") ? null : refuse("not_yours", { why: `the key is of “${me}”, the address names “${who.slice(0, 40)}”` })
}

const moment = (s: string | null) => (s === null ? null : /^\d{12,}$/.test(s) ? Number(s) : Date.parse(s))
/** The time asked for, in moments: whoever looks counts “today” in a zone of its own. The last twenty-four hours when nothing is said. */
export function period(req: NextRequest): { from: number; to: number } | null {
  const q = req.nextUrl.searchParams, to = moment(q.get("to")) ?? Date.now(), from = moment(q.get("from")) ?? to - 86_400_000
  return Number.isFinite(from) && Number.isFinite(to) && from < to ? { from, to } : null
}
export const noPeriod = () => refuse("bad_request", { why: "from and to: moments, 2026-12-30T00:00:00+10:00 or milliseconds; from is the earlier one" })
