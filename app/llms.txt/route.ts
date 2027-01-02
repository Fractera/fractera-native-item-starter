// @api list the pages of this site for an agent, one line each
import { shortList } from "@/lib/site/texts"

export const dynamic = "force-static"
export const GET = () => shortList()
