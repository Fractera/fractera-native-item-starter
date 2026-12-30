// @api keep an order of an outside agent and its payment
import { refuse } from "@/lib/requests/door"

// LAID AND CLOSED FROM BIRTH: an order of an agent of another node and its payment. It opens for everybody at once, by an update, when the network of nodes works. The guard refuses any other body of this file.
export const dynamic = "force-dynamic"
export function GET() { return refuse("closed") }
export function POST() { return refuse("closed") }
