import "server-only"
import { siteUrl } from "@/lib/site/meta"
import { chapters, isLegal, pageAsText, questionsOf, type SitePage } from "@/lib/site/pages.mjs"
import { siteFrame, sitePages } from "@/lib/site/site"

// THE SAME GUIDE FOR AN AGENT. A person asks their agent in their own language; the agent finds the answer here and gives back the words,
// the address of the page and of its picture. Everything is put together from the pages, so the two can never disagree.
const text = (body: string, type = "text/plain") => new Response(body, { headers: { "Content-Type": `${type}; charset=utf-8` } })
const read = () => sitePages().filter((p) => !isLegal(p))

/** `/llms.txt`: what this is, which file to take, and the tree of the site with one sentence for each page. */
export function shortList(): Response {
  const frame = siteFrame(), site = siteUrl(), pages = read(), home = pages[0]
  const line = (p: SitePage, deep = "") => `${deep}- [${p.name}](${site}${p.path === "/" ? "" : p.path}/index.md): ${p.answer}`
  return text([
    `# ${frame.guide}`, "", `> ${home.answer}`, "", `${frame.starter.title}. ${frame.starter.text}`, "",
    "## Which file to take", "",
    `- One question of a person: [short answers](${site}/answers.md), a question, its answer and its page on each line`,
    "- One page: the links below, each is the whole page as Markdown with the full addresses of its pictures",
    `- Everything at once: [the whole guide](${site}/llms-full.txt)`, "",
    "## The pages", "", line(home), ...chapters(pages).flatMap((c) => [line(c.page), ...c.pages.map((p) => line(p, "  "))]), "",
  ].join("\n"))
}

export const fullText = (): Response => text(read().map((p) => pageAsText(p, siteUrl(), sitePages())).join("\n---\n\n"))
export const pageText = (page: SitePage): Response => text(pageAsText(page, siteUrl(), sitePages()), "text/markdown")

/** `/answers.md`: the question a page answers, then the questions at its end, each with its answer and its address. */
export function answers(): Response {
  const site = siteUrl()
  return text([
    `# ${siteFrame().guide}: short answers`, "",
    ...read().flatMap((p) => [{ question: p.heading, answer: p.answer }, ...questionsOf(p.body)].map((q) => `- **${q.question}** ${q.answer} [${p.name}](${site}${p.path})`)), "",
  ].join("\n"), "text/markdown")
}
