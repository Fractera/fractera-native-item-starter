// @api take a request of an outside agent for a tool
import { refuse } from "@/lib/requests/door"

// LAID AND CLOSED FROM BIRTH: the very same tools, for an agent of another node. It opens for everybody at once, by an update, when the network of nodes works. The guard refuses any other body of this file.
export const dynamic = "force-dynamic"
export function GET() { return refuse("closed") }
export function POST() { return refuse("closed") }
