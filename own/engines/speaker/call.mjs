// The part of a paid service, played for nothing: the key decides how it answers (README.md beside this file).
import { Refusal } from '../../../lib/requests/refusals.mjs'

const RATE = 8000
const rest = (ms, signal) => new Promise((ok, no) => { const t = setTimeout(ok, ms); signal.addEventListener('abort', () => { clearTimeout(t); no(signal.reason) }, { once: true }) })

/** @param {{ ask: { text: string, voice: string }, key: string | null, signal: AbortSignal }} o */
export async function call({ ask: { text, voice }, key, signal }) {
  if (key === 'wrong') throw new Refusal('key_refused', { why: 'Sample speaker does not know this key' })
  if (key === 'empty') throw new Refusal('no_money', { why: 'the account at Sample speaker is empty' })
  if (key === 'refuses') throw new Refusal('service_refused', { why: 'Sample speaker does not read this text' })
  if (key === 'breaks') throw new Error('a hole in the code of the engine')
  await rest(key === 'silent' ? 60_000 : 300, signal)
  return { micros: 0, answer: wav(text.split(/\s+/).filter(Boolean), voice === 'high' ? 440 : 220) }
}

/** A soft tone for every word, longer for a longer one, as a wav file of one channel. */
function wav(words, pitch) {
  const pieces = words.map((w, i) => {
    const n = Math.round(RATE * (0.12 + Math.min(w.length, 12) * 0.02)), hz = pitch * [1, 1.125, 1.25, 1.5][(w.length + i) % 4], out = new Int16Array(n + 400)
    for (let k = 0; k < n; k++) out[k] = Math.round(Math.sin((2 * Math.PI * hz * k) / RATE) * 9000 * Math.sin((Math.PI * k) / n))
    return out
  })
  const length = pieces.reduce((n, p) => n + p.length, 0), bytes = Buffer.alloc(44 + length * 2)
  bytes.write('RIFF', 0); bytes.writeUInt32LE(36 + length * 2, 4); bytes.write('WAVEfmt ', 8); bytes.writeUInt32LE(16, 16); bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(1, 22)
  bytes.writeUInt32LE(RATE, 24); bytes.writeUInt32LE(RATE * 2, 28); bytes.writeUInt16LE(2, 32); bytes.writeUInt16LE(16, 34); bytes.write('data', 36); bytes.writeUInt32LE(length * 2, 40)
  let at = 44
  for (const p of pieces) for (const v of p) { bytes.writeInt16LE(v, at); at += 2 }
  return { bytes, seconds: length / RATE }
}
