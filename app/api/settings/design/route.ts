// @api the core reads and patches this element's own design
import { NextRequest } from "next/server"
import { z } from "zod"

import { readRawDesignConfig, writeDesignPatch } from "@/lib/architect/design-config-writer"
import { designConfigSchema } from "@/config/design-config.schema"
import { bodyOf, keyDenied, repaint, reply } from "@/lib/architect/node-settings-door"

// The design settings door for the core's panel. 🔒 The settings belong to the site: `DESIGN-CONFIG/design-config.json`.
// The core reads and writes them but keeps no copy, so the site lives even without the core.
// 🔒 A read also gives the JSON Schema of the fields (`config/design-config.schema.ts`): the core shows only the fields it also knows.
// 🔒 A write is a patch (`writeDesignPatch`: deep, `null` erases a key). Pages are redrawn without a build (`config/design-config.ts`).
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  const denied = keyDenied(req)
  if (denied) return denied
  return reply({ ok: true, config: readRawDesignConfig(), schema: z.toJSONSchema(designConfigSchema, { io: "input" }) })
}

export async function PATCH(req: NextRequest) {
  const denied = keyDenied(req)
  if (denied) return denied
  const result = writeDesignPatch(await bodyOf(req))
  if (!result.ok) return reply(result, result.reason === "bad-body" ? 400 : 500)
  repaint()
  return reply({ ok: true, config: result.config })
}
