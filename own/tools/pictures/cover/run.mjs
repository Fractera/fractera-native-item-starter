// A cover: the words go to the painter, the picture comes back as a file beside the answer.
const SIZE = { wide: [1200, 630], square: [1080, 1080], tall: [1080, 1920] }

/** @param {{ input: any, engine: (ask: any) => Promise<any>, file: (name: string, bytes: string, type: string) => void }} o */
export async function run({ input, engine, file }) {
  const [width, height] = SIZE[input.shape]
  file('cover.svg', await engine({ title: input.title, line: input.line ?? '', night: input.mood === 'night', width, height }), 'image/svg+xml')
  return { file: 'cover.svg', width, height }
}
