export function titleWords(dir: string): string
/** The marks of the pages and what stands in their places; each is read only when a page asks for it. */
export function factsOf(root: string): Record<string, () => string>
/** The methods a door answers. */
export function methodsOf(door: string): string[]
