export type Section = { path: string; name: string; says: string; fills: string | null }
export const SECTIONS: Section[]
export const HOOD: string
export function sectionAt(path: string): { name: string; order: number } | null
