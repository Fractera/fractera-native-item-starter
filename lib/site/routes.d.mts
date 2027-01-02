export type Route = { at: string; file: string; methods: string[]; words: string; group: string }
/** The methods a door answers. */
export function methodsOf(door: string): string[]
export function routesOn(root: string): Route[]
export function routesOf(root: string): Route[]
export function byGroup(routes: Route[]): { name: string; routes: Route[] }[]
