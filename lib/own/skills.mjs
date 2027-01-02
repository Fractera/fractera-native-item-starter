// THE SKILLS AND THE COMMANDS OF THIS ELEMENT, read once for everybody: the check of the instruction, the pages of the site, `npm run own`.
//   .claude/skills/<group>/skills/<name>   the skills every native element has: a group is a folder with a plugin.json
//   .claude/skills/<name>                  a skill of other people: SOURCE.md says where it comes from
//   own/skills/<name>                      what this element does by a phrase in the chat
// Claude Code reads skills in `.claude/skills` alone, so `npm run own` writes a mirror of own/skills into the group `own`, outside git.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

export const OWN_GROUP = 'own'
/** The five parts of an own skill: whoever has read one has read them all. */
export const PARTS = ['When', 'What can be done', 'What cannot be done yet', 'The command', 'What to say']

const dirs = (d) => { try { return readdirSync(d).filter((n) => !n.startsWith('.') && statSync(join(d, n)).isDirectory()).sort() } catch { return [] } }
const read = (f) => { try { return readFileSync(f, 'utf8').replace(/\r\n/g, '\n') } catch { return null } }

/** The description of a skill, its folded lines put together. @param {string} head */
export function aboutOf(head) {
  const lines = head.split('\n'), at = lines.findIndex((l) => /^description:/.test(l))
  if (at < 0) return ''
  let end = at + 1
  while (end < lines.length && /^\s/.test(lines[end])) end++
  return [lines[at].replace(/^description:\s*([>|]-?)?\s*/, ''), ...lines.slice(at + 1, end)].map((l) => l.trim()).filter(Boolean).join(' ').replace(/^["']|["']$/g, '')
}

/** @typedef {{ name: string, group: string, file: string, head: string, about: string, body: string }} Skill */
/** One skill, taken apart. @returns {Skill} */
function skillAt(root, dir, group) {
  const file = `${dir}/SKILL.md`, text = read(join(root, file)) ?? '', m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  return { name: dir.split('/').at(-1) ?? '', group, file, head: m?.[1] ?? '', about: aboutOf(m?.[1] ?? ''), body: m?.[2] ?? text }
}

/** What an own skill says under its heading. @param {string} body @param {string} part */
export const partOf = (body, part) => body.split(/^## /m).find((p) => p.split('\n')[0].trim() === part)?.split('\n').slice(1).join('\n').trim() ?? ''
/** The tools an own skill asks, `<group>/<tool>`. @param {string} body */
export const toolsOf = (body) => [...body.matchAll(/npm run tool:ask -- ([a-z][a-z0-9-]*\/[a-z][a-z0-9-]*)/g)].map((m) => m[1])
/** What a skill is for, in its first sentence, without the word of its kind. @param {string} about */
export const firstWords = (about) => about.replace(/^(Builder skill|Work skill|Both natures)\.\s*/, '').match(/^.*?[.!?](?=\s|$)/)?.[0] ?? about

/** @param {string} root @returns {{ common: Skill[], outside: (Skill & { source: string })[], own: Skill[], stray: string[] }} */
export function readSkills(root) {
  const at = '.claude/skills', common = [], outside = [], stray = []
  for (const name of dirs(join(root, at))) {
    if (name === OWN_GROUP) continue
    const dir = `${at}/${name}`, source = read(join(root, dir, 'SOURCE.md'))
    if (read(join(root, dir, '.claude-plugin', 'plugin.json')) !== null) common.push(...dirs(join(root, dir, 'skills')).map((n) => skillAt(root, `${dir}/skills/${n}`, name)))
    else if (source !== null) outside.push({ ...skillAt(root, dir, 'outside'), source })
    else stray.push(dir)
  }
  return { common, outside, own: dirs(join(root, 'own/skills')).map((n) => skillAt(root, `own/skills/${n}`, OWN_GROUP)), stray }
}

/** @typedef {{ name: string, what: string, check?: boolean, commands: Record<string, { what: string, takes?: string, gives?: string }> }} Shelf */
/** The registry of commands; an element with commands of its own keeps theirs in own/commands.json, in the same form. @param {string} root @param {'all' | 'common' | 'own'} [whose] @returns {Shelf[]} */
export const readCommands = (root, whose = 'all') => [...(whose === 'own' ? [] : ['scripts/registry.json']), ...(whose === 'common' ? [] : ['own/commands.json'])].flatMap((f) => { try { return JSON.parse(read(join(root, f)) ?? '{}').groups ?? [] } catch { return [] } })
