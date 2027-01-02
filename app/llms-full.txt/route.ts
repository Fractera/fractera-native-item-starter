// @api give the whole guide as one text for an agent
import { fullText } from "@/lib/site/texts"

export const dynamic = "force-static"
export const GET = () => fullText()
