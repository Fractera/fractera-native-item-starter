export type SitePage = {
  path: string
  /** Where the page lies in the element's folder. */
  file: string
  /** true — this element's own page (`own/guide/`), false — a page that comes with every native element (`guide/`). */
  own: boolean
  name: string
  title: string
  heading: string
  answer: string
  order: number
  changed: string | null
  /** An outline of a page that is still to be written (`skeleton: yes`). */
  skeleton: boolean
  /** Kept away from search engines: an outline, or an own page with `search: no`. */
  closed: boolean
  picture: { file: string; alt: string } | null
  cover: { file: string; alt: string } | null
  next: string[]
  /** The functions of the element this page explains: `tool texts/count-words`, `service openai`. */
  tells: string[]
  road: number[]
  body: string
}
export type SiteHeading = { level: number; text: string; id: string }
export type SiteQuestion = { question: string; answer: string; text: string }

export const FOLDERS: { dir: string; own: boolean }[]
export const PICTURES: string
export function siteRoot(): string
export function ownRoot(): string
export function starterSite(root: string, id: string): boolean
export function starterIn(root: string): boolean
export function plain(text: string): string
export function anchor(text: string): string
export function blockOf(text: string): string
export function parsePage(text: string): { head: Record<string, string>; body: string }
export const LEGAL: number
export function readPages(root?: string, words?: Record<string, string | (() => string)>, living?: string): SitePage[]
export function isLegal(page: SitePage): boolean
export function partsOf(body: string): { lead: string; main: string; short: string; questions: string }
export function pageAt(path: string, pages?: SitePage[]): SitePage | null
export function chapters(pages?: SitePage[]): { page: SitePage; pages: SitePage[] }[]
export function partNamed(page: SitePage, heading: string): string
export function picturesOn(page: SitePage): { file: string; alt: string }[]
export function crumbs(page: SitePage, pages?: SitePage[]): SitePage[]
export function headingsOf(body: string): SiteHeading[]
export function questionsOf(body: string): SiteQuestion[]
export function pageAsText(page: SitePage, site: string, pages?: SitePage[]): string
export function pictures(root?: string, living?: string): Map<string, string>
export function sitePictures(): Map<string, string>
