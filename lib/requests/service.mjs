// A CALL TO AN OUTSIDE SERVICE (core step 1038): what a service says with a status is said here once in the words of the dictionary, so an engine is ten lines and every engine refuses alike.
import { Refusal } from './refusals.mjs'

const EMPTY = /insufficient[_ ](quota|funds|balance|credits?)|current quota|credit balance|out of credits?|\bbilling\b|payment required/i
const words = (text) => { try { const b = JSON.parse(text); return String(b?.error?.message ?? b?.message ?? b?.detail ?? b?.error ?? text) } catch { return text } }

/** The refusal behind a status and the words that came with it. @param {number} status @param {string} text @param {string} service @param {string | null} [again] */
export function serviceRefusal(status, text, service, again) {
  const said = words(text).replace(/\s+/g, ' ').trim().slice(0, 300), why = `${service} answered ${status}${said ? `: ${said}` : ''}`
  const retryAfter = Number(again) > 0 ? Math.ceil(Number(again)) : undefined
  if (status === 402 || (status >= 400 && status < 500 && EMPTY.test(said))) return new Refusal('no_money', { why })
  if (status === 401 || status === 403) return new Refusal('key_refused', { why })
  if (status === 408 || status === 504) return new Refusal('service_silent', { why })
  return new Refusal('service_refused', { why, ...(retryAfter || status === 429 || status >= 500 ? { retryAfter: retryAfter ?? 60 } : {}) })
}

/**
 * `fetch` that answers or throws a refusal of the dictionary. An engine's `call.mjs`:
 *   const r = await askService('Exa', 'https://api.exa.ai/search', { method: 'POST', headers: { 'x-api-key': key }, body: JSON.stringify(ask) }, signal)
 *   const found = await r.json()
 *   return { answer: found.results, micros: Math.round(found.costDollars.total * 1e6) }
 * @param {string} service @param {string} url @param {RequestInit} init @param {AbortSignal} signal @returns {Promise<Response>}
 */
export async function askService(service, url, init, signal) {
  let r
  try { r = await fetch(url, { ...init, signal }) } catch (e) {
    if (signal.reason instanceof Refusal) throw signal.reason
    const x = /** @type {any} */ (e)
    throw new Refusal('service_silent', { why: `${service} did not answer: ${String(x?.cause?.code ?? x?.message ?? x).slice(0, 200)}` })
  }
  if (r.ok) return r
  throw serviceRefusal(r.status, await r.text().catch(() => ''), service, r.headers.get('retry-after'))
}
