// A long work: part by part, each one kept as soon as it is ready. A cut in the middle loses nothing that was paid for: begun again, it goes on from the first part that is missing.
/** @param {{ input: any, kept: { parts: number, seconds: number } | null, engine: (ask: any) => Promise<any>, keep: (kept: any) => void, file: (name: string, bytes: Uint8Array, type: string) => void, event: (name: string, note: string) => void }} o */
export async function run({ input, kept, engine, keep, file, event }) {
  const parts = input.text.match(/[^.!?]+[.!?]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [input.text]
  let { parts: done, seconds } = kept ?? { parts: 0, seconds: 0 }
  for (const text of parts.slice(done)) {
    const sound = await engine({ text, voice: input.voice })
    done += 1
    seconds += sound.seconds
    file(`part-${done}.wav`, sound.bytes, 'audio/wav')
    keep({ parts: done, seconds })
    event('part-ready', `part ${done} of ${parts.length}`)
  }
  return { parts: done, seconds: Math.round(seconds * 10) / 10 }
}
