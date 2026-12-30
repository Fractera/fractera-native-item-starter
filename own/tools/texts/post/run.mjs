// A post. “Today” is the day of the asker's person: the moment and the zone come with the request, this machine's own clock is never asked what day it is there.
/** @param {{ input: any, at: string | null, tz: string, engine: (ask: any) => Promise<string> }} o */
export async function run({ input, at, tz, engine }) {
  const moment = at ? new Date(at) : new Date(), say = (o) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, ...o }).format(moment)
  const day = `${say({ weekday: 'long' })}, ${say({ day: 'numeric', month: 'long' })}`, date = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(moment)
  return { text: await engine({ day, topic: input.topic, points: input.points ?? [] }), date }
}
