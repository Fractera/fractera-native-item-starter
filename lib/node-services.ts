// Where two natives of the node answer this element: the sign-in and the data. The core writes both addresses into the element's environment
// when it installs it, so nothing is guessed here: no address means that the native is not on this node.
// Every other neighbour is asked by its door and its key: `lib/neighbour.mjs`.
const at = (name: string) => process.env[name]?.trim().replace(/\/+$/, "") || null

export const authUrl = (): string | null => at("AUTH_SERVICE_URL")
export const dataUrl = (): string | null => at("REMOTE_DATA_URL")
