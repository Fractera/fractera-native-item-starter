// @api give an outside agent the list of its orders
import { refuse } from "@/lib/requests/door"

// LAID AND CLOSED FROM BIRTH: what an agent of another node ordered here. It opens for everybody at once, by an update, when the network of nodes works. The guard refuses any other body of this file.
export const dynamic = "force-dynamic"
export function GET() { return refuse("closed") }
export function POST() { return refuse("closed") }
