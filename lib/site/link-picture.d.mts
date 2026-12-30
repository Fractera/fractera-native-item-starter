export const WIDTH: number
export const HEIGHT: number
export function themeColors(root: string): Record<string, string>
export function linkPicture(page: { heading: string; answer?: string; guide: string; road?: number[]; root: string }): Promise<Buffer>
