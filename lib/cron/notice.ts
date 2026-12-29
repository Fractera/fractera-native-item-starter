import { coreUrl } from "../a2a/log"
import { type CronSchedule, wordsOf } from "./due"
import { sendToOwner } from "./telegram"
import { elementId } from "./wake"

// УВЕДОМЛЕНИЕ В ГЛАВНЫЙ ЧАТ (шаг узла 636-8). Владелец узла 2026-11-03: «события крон должны приходить не затрагивая искусственный
// интеллект независимо от происходящих процессов оно просто должно всплыть по расписанию и всё»; выбор — «Дверь ядра «уведомление»
// (Рекомендую)». В свою минуту часы зовут дверь ядра `/api/node/notice` с ключом узла: ядро шлёт ботом главного агента «⏰ Напоминание ·
// <имя этого элемента>» и слова записи цитатой. Это API, о котором агенты договорились один раз (закон «Only agents talk to agents»):
// код зовёт его напрямую, ни один агент и ни одна модель в эту минуту не участвуют.
// 636-10 (владелец 2026-11-03: «каждый элемент имеет право способен жить своей собственной жизнью вставить свои собственные задания
// отправлять уведомления через своего Telegram бота если существует если не существует то через тебя. И да если существует очевидно
// придёт два уведомления одновременно? Пусть будет пока так»): у элемента со своим ботом те же слова уходят и в его бот.
// 🔒 One message in each of the two chats (core steps 989-9, 1036-8): the core says the words in this element's own chat too and counts those copies (`own`). None were counted — an older core, a bot it did not reach — and
// this element says them there itself. ✗ Before, both did: the stand heard every reminder of a native element with a bot twice.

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
  // Свой бот — свой канал (закон «Only agents talk to agents» его не запрещает); нет бота — `sendToOwner` молча отвечает «не подключён».
  // ⏰ — тот же знак, что в главном чате: напоминание по расписанию, без модели; сообщение не удаляется (шаг узла 639).
  const own = await sendToOwner(`⏰ ${text}`).catch(() => ({ ok: false, detail: "own bot failed" }))
  return { ok: main.ok || own.ok, detail: `${main.detail}${own.ok ? " · own bot too" : ""}` }
}
