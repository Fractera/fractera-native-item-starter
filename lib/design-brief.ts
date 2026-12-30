import "server-only"
import { readFileSync, renameSync, writeFileSync } from "fs"
import { join } from "path"
import { elementRoot } from "@/lib/element-root"

// The design brief of the element is the `design` part of the passport `OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json`: audience, character,
// references (a link and/or a `media` picture from the element's own storage), what to avoid, the design skill.
// The passport field `designSkill` keeps step with `design.skill`: the indicator and `npm run design-skill` read it.
// The agent's design pass reads the brief first (`.claude/modes/build-design.md`). The core takes it too, for `create --look-like`.
// The shape is in `lib/design-brief-shape.ts`, with the same rules as in the core.
import { normalizeBrief, type DesignBrief } from "@/lib/design-brief-shape"
export { normalizeBrief, type DesignBrief, type BriefReference, type BriefPinned } from "@/lib/design-brief-shape"

const passportPath = () => join(elementRoot(), "OWN-SERVICE-PROPS", "OWN-SERVICE-PROPS.json")

/** The brief from the passport; if the brief names no skill, `designSkill` is used. */
export function readBrief(): DesignBrief {
  try {
    const p = JSON.parse(readFileSync(passportPath(), "utf8")) as { design?: unknown; designSkill?: unknown }
    const n = normalizeBrief(p.design)
    const brief = n.ok && n.brief ? n.brief : {}
    if (!brief.skill && typeof p.designSkill === "string" && p.designSkill.trim()) brief.skill = p.designSkill.trim()
    return brief
  } catch {
    return {}
  }
}

/** Write the whole brief into the passport, atomically; `designSkill` follows `design.skill`. */
export function writeBrief(raw: unknown): { ok: true; brief: DesignBrief } | { ok: false; reason: string } {
  const n = normalizeBrief(raw)
  if (!n.ok) return n
  const file = passportPath()
  let props: Record<string, unknown>
  try { props = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown> } catch { return { ok: false, reason: "passport-unreadable" } }
  const brief = n.brief ?? {}
  if (Object.keys(brief).length) props.design = brief
  else delete props.design
  if (brief.skill) props.designSkill = brief.skill
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
  try {
    writeFileSync(tmp, JSON.stringify(props, null, 2) + "\n", "utf8")
    renameSync(tmp, file)
  } catch { return { ok: false, reason: "write-failed" } }
  return { ok: true, brief }
}
