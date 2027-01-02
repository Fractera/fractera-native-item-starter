export type Tone = "asks" | "works" | "back" | "written" | "refused"
export const TONES: Tone[]
export function roadOf(text: string): { tone: Tone; title: string; words: string; address: string[] }[]
export function exchangeOf(text: string): { tone: Tone; title: string; line: string; body: string }[]
export function fanOf(text: string): { columns: string[][]; note: string }
export function compareOf(text: string): { sides: { title: string; columns: string[][]; count: number }[]; note: string }
/** `later`: a place that is empty today and shows its form. */
export type TreeFile = { name: string; folder: boolean; number: string; note: string; later: boolean; inside: TreeFile[] }
export function filesOf(text: string): TreeFile[]
export function hintOf(text: string): { title: string; words: string }[]
export type Change = { kind: "Added" | "Changed" | "Removed"; what: string; words: string }
export function versionsOf(text: string): { number: string; day: string; title: string; changes: Change[] }[]
export function drawingsInWords(body: string): string
