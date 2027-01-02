import "server-only"
import { readOwn } from "@/lib/own/read.mjs"
import { REFUSALS } from "@/lib/requests/refusals.mjs"
import { siteUrl } from "@/lib/site/meta"
import { chapters, isLegal, pageAsText, partNamed, picturesOn, questionsOf, siteRoot, type SitePage } from "@/lib/site/pages.mjs"
import { siteFrame, sitePages } from "@/lib/site/site"

// WHAT A MACHINE READS INSTEAD OF THE SCREEN: the list of pages (`/llms.txt`), the whole guide in one file (`/llms-full.txt`), one page
// (`/<page>/index.md`), and every question with its answer (`/answers.md`). All of it is made from the pages themselves. The legal pages
// are left out: they say nothing about the element. An outline of a page is left out too, but for the home: without it there is no guide.
const text = (body: string, type = "text/plain") => new Response(body, { headers: { "Content-Type": `${type}; charset=utf-8` } })
/** The part of the home that says for whom the element is. An agent reads it among the first lines. */
const WHO = "Who is it for?"
const read = () => sitePages().filter((p) => !isLegal(p) && (!p.skeleton || p.path === "/"))
/** A part of the home by its heading; an outline has hints there and no words yet. */
const homePart = (home: SitePage, heading: string) => (home.skeleton ? "" : partNamed(home, heading))

export function shortList(): Response {
  const frame = siteFrame(), site = siteUrl(), pages = read(), home = pages[0], who = homePart(home, WHO)
  const line = (p: SitePage, deep = "") => `${deep}- [${p.name}](${site}${p.path === "/" ? "" : p.path}/index.md): ${p.answer}`
  return text([
    `# ${frame.guide}`, "", `> ${home.answer}`, "", `${frame.starter.title}. ${frame.starter.text}`, "", ...(who ? [`## ${WHO}`, "", who, ""] : []),
    "## Which file to take", "",
    `- One question of a person: [short answers](${site}/answers.md), a question, its answer and its page on each line`,
    "- One page: the links below, each is the whole page as Markdown with the full addresses of its pictures",
    `- Everything at once: [the whole guide](${site}/llms-full.txt)`, "",
    "## The pages", "", line(home), ...chapters(pages).flatMap((c) => [line(c.page), ...c.pages.map((p) => line(p, "  "))]), "",
  ].join("\n"))
}

/** The whole guide for somebody's helper: first what the element is and is not, then where each question is answered, the pages, the
 *  troubles with their cures, the pictures. It gives facts and asks the reading agent for nothing. */
export function fullText(): Response {
  const frame = siteFrame(), site = siteUrl(), pages = read(), home = pages[0], who = homePart(home, WHO), not = homePart(home, "What can the element not do?") || homePart(home, "What it does not do")
  const version = readOwn(siteRoot()).versions[0], changed = pages.map((p) => p.changed ?? "").sort().at(-1)
  const asked = pages.flatMap((p) => [p.heading, ...questionsOf(p.body).map((q) => q.question)].map((q) => `- ${q} ${site}${p.path}`))
  const shown = pages.flatMap((p) => picturesOn(p).map((x) => [`![${x.alt}](${site}/pictures/${x.file})`, `Seen on: ${site}${p.path}`, `Give it when somebody asks: ${p.heading}`, ""].join("\n")))
  return text([
    `# ${frame.guide}: the whole guide in one text`, "",
    "## What it is", "", `${home.answer} ${frame.starter.title}. ${frame.starter.text}`, "",
    ...(who ? [`## ${WHO}`, "", who, ""] : []),
    ...(not ? ["## What it does not do", "", not, ""] : []),
    "## Questions, and the page that answers each", "", ...asked, "",
    "## The pages", "", pages.map((p) => pageAsText(p, site, sitePages())).join("\n---\n\n"),
    "## Troubles and their cures", "", "Every refusal of the element, its code and status, what it means and what to do.", "",
    ...Object.entries(REFUSALS).map(([code, r]) => `- \`${code}\` ${r.status}: ${r.means} ${r.todo === "Nothing." ? "There is nothing to do." : r.todo}`), "",
    "## The pictures", "", ...shown, `Every page also has a picture of itself for a link: its address and \`/snippet.png\` after it, for example ${site}/snippet.png`, "",
    "## The version", "", `${frame.name} ${version?.version ?? ""}${version?.date ? `, ${version.date}` : ""}.${changed ? ` The newest page was changed on ${changed}.` : ""}`, "",
  ].join("\n"))
}
export const pageText = (page: SitePage): Response => text(pageAsText(page, siteUrl(), sitePages()), "text/markdown")

/** Every question a person asks, with its answer: the heading of each page and its part “Questions”. */
export function answers(): Response {
  const site = siteUrl()
  return text([
    `# ${siteFrame().guide}: short answers`, "",
    ...read().flatMap((p) => [{ question: p.heading, answer: p.answer }, ...questionsOf(p.body)].map((q) => `- **${q.question}** ${q.answer} [${p.name}](${site}${p.path})`)), "",
  ].join("\n"), "text/markdown")
}
