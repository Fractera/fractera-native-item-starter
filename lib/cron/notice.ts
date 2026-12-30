import { coreUrl } from "../a2a/log"
import { type CronSchedule, wordsOf } from "./due"
import { sendToOwner } from "./telegram"
import { elementId } from "./wake"

// A notice in the main chat: in its minute the clock calls the core's door `/api/node/notice` with the node key. No agent and no model take part.
// The core's main agent bot sends a ⏰ reminder with this element's name and quotes the entry's words. Code may call this agreed API directly.
// An element with its own bot also says the words there: one message in each of the two chats.
// 🔒 The core says them in the element's own chat too and counts those copies (`own`). If it counts none, the element says them itself.
// ✗ When both said them, every reminder of a native element with a bot was heard twice.

export async function noticeMainChat(s: CronSchedule): Promise<{ ok: boolean; detail: string }> {
  const text = wordsOf(s)
  if (!text) return { ok: false, detail: "no message text" }
  const me = elementId()
  const core = coreUrl()
  const key = process.env.SETTINGS_SECRET?.trim()
  if (!me) return { ok: false, detail: "this element has no id (OWN-SERVICE-PROPS.json → id)" }
  if (!core) return { ok: false, detail: "the core's address is unknown (NODE_DOMAIN_FILE → logs/runtime.json)" }
  if (!key) return { ok: false, detail: "no node key (SETTINGS_SECRET)" }
  let main = { ok: false, own: 0, detail: "" }
  try {
    const r = await fetch(`${core}/api/node/notice`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-node-key": key },
      body: JSON.stringify({ from: me, kind: "reminder", text, ownBot: false, own: {} }),
      signal: AbortSignal.timeout(20_000),
    })
    const b = (await r.json().catch(() => ({}))) as { ok?: boolean; detail?: string; reason?: string; own?: unknown }
    main = { ok: b.ok === true, own: Number(b.own) || 0, detail: b.ok ? `main chat: ${b.detail ?? "sent"}` : `the core answered ${r.status}: ${b.reason ?? b.detail ?? "no reason"}` }
  } catch (e) {
    main.detail = `the core did not answer: ${(e as Error).message}`
  }
  if (main.own > 0) return { ok: true, detail: main.detail }
  // The own bot is the element's own channel, allowed by the law "Only agents talk to agents". With no bot, `sendToOwner` answers "not connected".
  // ⏰ is the same sign as in the main chat: a scheduled reminder, no model. The message is not deleted.
  const own = await sendToOwner(`⏰ ${text}`).catch(() => ({ ok: false, detail: "own bot failed" }))
  return { ok: main.ok || own.ok, detail: `${main.detail}${own.ok ? " · own bot too" : ""}` }
}
