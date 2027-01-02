import addresses from "@/own/addresses.json"

// WHO MAY KNOCK AT `/api`. Everything under `/api` is closed to a stranger. A door stands in this list for one of two reasons: it guards
// itself (a key, a signature), or it gives what a visitor sees on the site anyway. A door forgotten here works on the author's machine
// and answers 401 to everybody else, so a new door that must be open is named here in the same commit.
const OPEN = [
  "/api/health",
  "/api/own-service-props",
  "/api/config-image",
  "/api/media/icons",
  "/api/core-origin",
  "/api/auth/callback",
  "/api/task-report", // answers on this machine alone
  "/api/settings", // the settings key of the node
  "/api/a2a", // the node key
  "/api/callers", // the key of the one who asks
  "/api/contract",
  "/api/network", // closed from birth: it answers with one refusal
  ...(addresses as string[]).map((name) => `/api/${name}`), // own/addresses: the key of the one who asks
]
/** One stored file by its number: the number is known from the page that shows it. */
const STORED_FILE = /^\/api\/media\/[^/]+\/file\/?$/

export function isOpenDoor(pathname: string): boolean {
  return STORED_FILE.test(pathname) || OPEN.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

/** The sign-in cookies of the node and the ticket of an element that stands on its own domain. Whether they are true, the door asks. */
export const SESSION_COOKIES = ["authjs.session-token", "__Secure-authjs.session-token", "fractera-ticket"]
