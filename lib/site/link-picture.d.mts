export const WIDTH: number
export const HEIGHT: number
export function themeColors(root: string): Record<string, string>
export function linkPicture(page: {
  heading: string; answer?: string; name: string; logo?: string | null; open?: string; button?: string; more?: string
  ticks?: string[]; road?: number[]; fan?: string[][]; cover?: string | null; root: string
}): Promise<Buffer>
