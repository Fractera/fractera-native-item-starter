// @api the core reads and changes what you said about the look
import { NextRequest } from "next/server"

import { readBrief, writeBrief } from "@/lib/design-brief"
import { BRIEF_SCHEMA, mergeBrief } from "@/lib/design-brief-shape"
import { bodyOf, keyDenied, reply } from "@/lib/architect/node-settings-door"

// The element's design brief for the core's design tab: who the site is for, its character, what to avoid, references.
// 🔒 A patch, not a replacement: the core sends only changed fields, the others stay (first of all the record of the pinned prototype).
// `null` erases a field, and `normalizeBrief` checks the result.
// Pages are not redrawn: the brief is read by the element's agent and the core, not by a visitor.
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  const denied = keyDenied(req)
  if (denied) return denied
  return reply({ ok: true, config: readBrief(), schema: BRIEF_SCHEMA })
}

export async function PATCH(req: NextRequest) {
  const denied = keyDenied(req)
  if (denied) return denied
  const patch = await bodyOf(req)
  if (typeof patch !== "object" || patch === null || Array.isArray(patch)) return reply({ ok: false, reason: "bad-body" }, 400)
  const r = writeBrief(mergeBrief(readBrief(), patch))
  if (!r.ok) return reply(r, r.reason === "write-failed" || r.reason === "passport-unreadable" ? 500 : 400)
  return reply({ ok: true, config: r.brief })
}
