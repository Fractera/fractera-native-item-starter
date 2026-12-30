export type Area = { at: string; words: string }
export function ignoredBy(text: string): (path: string, isFolder: boolean) => boolean
export function filesOn(root: string): string[]
export function areasOf(root: string, files?: string[]): Area[]
export function filesTree(root: string): string
export function areasList(root: string): string
