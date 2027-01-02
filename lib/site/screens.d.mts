import type { Plugin } from "unified"
export const screensTogether: Plugin
export function screensIn(body: string): { file: string; notes: string[] }[]
