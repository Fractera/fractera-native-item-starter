// @api give every question of the guide with its short answer
import { answers } from "@/lib/site/texts"

export const dynamic = "force-static"
export const GET = () => answers()
