// A text put together by code. A real engine asks its model here.
/** @param {{ ask: { day: string, topic: string, points: string[] } }} o */
export async function call({ ask: { day, topic, points } }) {
  return { micros: 0, answer: [`${day}. ${topic.replace(/[.!?]*$/, '')}.`, ...(points.length ? ['', ...points.map((p) => `· ${p}`)] : [])].join('\n') }
}
