"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"

// THE HIGHLIGHT OF A BLOCK. The architect opens a page in the preview of the core, points at a block and gets its address: a frame over the
// block, drawn in a layer of its own (`position: fixed`), so the page itself never changes. The name of the block stands on the frame.
//
// 🔒 The core turns it on, never a visitor: the preview says `{ type: "fractera:highlight", on }`, and only an own origin is listened to.
// 🔒 An address is page · file · block: `data-page` and `data-file` stand on the page, `data-block` on every container
// (`npm run widgets:ids`; a block of a Markdown page is named by its first words).
// 🔒 The address goes to the core (`fractera:block`, then `fractera:update`), it is not copied here: a browser may close the clipboard to a
// page shown inside a page of another origin.

type Target = { rect: DOMRect; bid: string; kind: string; page: string; file: string }

const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"])
// A found block is lit for three seconds and goes out.
const FLASH_MS = 3000
const FADE_MS = 400

function zoneOf(host: string): string {
  const labels = host.split(".")
  return labels.length > 2 ? labels.slice(1).join(".") : host
}

/** An own origin: localhost on the node's machine, or https in the zone of this site. */
function ownOrigin(origin: string): boolean {
  let url: URL
  try { url = new URL(origin) } catch { return false }
  const host = window.location.hostname
  if (LOCAL.has(host)) return LOCAL.has(url.hostname)
  if (url.protocol !== "https:") return false
  const zone = zoneOf(host)
  return url.hostname === zone || url.hostname.endsWith(`.${zone}`)
}

// On a domain of its own the element stands in another zone than the core. Its server knows the exact address of the core: it is asked once,
// and the answer is waited for, because the first word of the preview comes right after the page has loaded.
let coreOriginAsked: Promise<string | null> | null = null
function coreOrigin(): Promise<string | null> {
  coreOriginAsked ??= fetch("/api/core-origin", { cache: "no-store" })
    .then((r) => r.json())
    .then((j: { origin?: unknown }) => (typeof j.origin === "string" ? j.origin : null))
    .catch(() => null)
  return coreOriginAsked
}

/** An own origin, or the core of this node. */
async function trusted(origin: string): Promise<boolean> {
  return ownOrigin(origin) || origin === (await coreOrigin())
}

/** A wrapper with `display: contents` has no box of its own: the frame goes round its children. A real element is framed by its own box,
 *  for it may have no children at all. */
function boxOf(el: Element): DOMRect | null {
  if (getComputedStyle(el).display !== "contents") {
    const own = el.getBoundingClientRect()
    return own.width > 0 && own.height > 0 ? own : null
  }
  const rects = Array.from(el.children).map((c) => c.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0)
  if (rects.length === 0) return null
  const left = Math.min(...rects.map((r) => r.left))
  const top = Math.min(...rects.map((r) => r.top))
  const right = Math.max(...rects.map((r) => r.right))
  const bottom = Math.max(...rects.map((r) => r.bottom))
  return new DOMRect(left, top, right - left, bottom - top)
}

function addressText(t: Target): string {
  return `Page: ${t.page}\nFile: ${t.file}\nBlock: ${t.bid} (${t.kind})\nLink: ${blockLink(t.page, t.bid)}`
}

/** The link to a block: the path of the page and `#block=<id>`, without the origin, because the port of a node changes. It goes into the
 *  field «find a block» of the preview; an agent gives it back when the block is done. */
function blockLink(page: string, bid: string): string {
  return `${page}#block=${bid}`
}

/** The first child of a wrapper with `display: contents` that has a box: that is where the page scrolls to. */
function firstBoxed(el: Element): Element | null {
  return Array.from(el.children).find((c) => {
    const r = c.getBoundingClientRect()
    return r.width > 0 && r.height > 0
  }) ?? null
}

export function BlockHighlight() {
  const [on, setOn] = useState(false)
  const [target, setTarget] = useState<Target | null>(null)
  const [parent, setParent] = useState<{ source: MessageEventSource; origin: string } | null>(null)
  const [copied, setCopied] = useState(false)
  // The block found by a link: its frame stands for FLASH_MS and goes out. It lives apart from the highlight.
  const [flash, setFlash] = useState<{ el: Element; rect: DOMRect; fading: boolean } | null>(null)
  const flashTimers = useRef<number[]>([])

  // Turned on and off by a word of an own origin alone.
  useEffect(() => {
    async function onMessage(e: MessageEvent) {
      const d = e.data as { type?: string; on?: boolean } | null
      if (!d || d.type !== "fractera:highlight" || !e.source || !(await trusted(e.origin))) return
      setOn(Boolean(d.on))
      setParent({ source: e.source, origin: e.origin })
      if (!d.on) setTarget(null)
      ;(e.source as WindowProxy).postMessage({ type: "fractera:highlight-state", on: Boolean(d.on) }, e.origin)
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [])

  // Looking for a block by its link: `{ type: "fractera:locate", bid }` from an own origin → scroll to it, frame it for FLASH_MS, answer
  // `fractera:locate-state { bid, found }`. A visitor with `#block=` in the address sees nothing: the address itself is not read here.
  useEffect(() => {
    async function onMessage(e: MessageEvent) {
      const d = e.data as { type?: string; bid?: unknown } | null
      if (!d || d.type !== "fractera:locate" || !e.source || !(await trusted(e.origin))) return
      const bid = typeof d.bid === "string" ? d.bid : ""
      const el = bid ? document.querySelector(`[data-block="${CSS.escape(bid)}"]`) : null
      const anchor = el ? firstBoxed(el) : null
      ;(e.source as WindowProxy).postMessage({ type: "fractera:locate-state", bid, found: Boolean(anchor) }, e.origin)
      if (!el || !anchor) return
      // 🛑 Never `scrollIntoView`: it scrolls the parents too, and the window of the core on the same site goes with them. Only this document
      // is moved.
      const r = anchor.getBoundingClientRect()
      // A block higher than the window is shown from its top, not from its middle.
      const gap = r.height < window.innerHeight ? (window.innerHeight - r.height) / 2 : 16
      // 🛑 `behavior: "instant"` is needed: `<html>` scrolls smoothly, and a smooth scroll inside a preview may stop on the way: the block is
      // «found» and the window stays at the top.
      window.scrollTo({ top: Math.max(0, window.scrollY + r.top - gap), behavior: "instant" })
      for (const t of flashTimers.current) window.clearTimeout(t)
      const rect = boxOf(el)
      if (!rect) return
      setFlash({ el, rect, fading: false })
      flashTimers.current = [
        window.setTimeout(() => setFlash((f) => (f ? { ...f, fading: true } : f)), FLASH_MS),
        window.setTimeout(() => setFlash(null), FLASH_MS + FADE_MS),
      ]
    }
    window.addEventListener("message", onMessage)
    return () => {
      window.removeEventListener("message", onMessage)
      for (const t of flashTimers.current) window.clearTimeout(t)
    }
  }, [])

  // The frame of a found block follows it when the page scrolls or the window changes.
  useEffect(() => {
    if (!flash) return
    const el = flash.el
    const onMove = () => {
      const rect = boxOf(el)
      if (rect) setFlash((f) => (f && f.el === el ? { ...f, rect } : f))
    }
    window.addEventListener("scroll", onMove, true)
    window.addEventListener("resize", onMove)
    return () => {
      window.removeEventListener("scroll", onMove, true)
      window.removeEventListener("resize", onMove)
    }
  }, [flash?.el])

  // The nearest block with an address under the pointer, framed by what it holds.
  useEffect(() => {
    if (!on) return
    let current: Element | null = null
    const measure = (el: Element) => {
      const rect = boxOf(el)
      const pageEl = el.closest("[data-page]")
      if (!rect) return
      setTarget({
        rect,
        bid: el.getAttribute("data-block") ?? "",
        kind: el.getAttribute("data-kind") ?? "",
        page: pageEl?.getAttribute("data-page") ?? window.location.pathname,
        file: pageEl?.getAttribute("data-file") ?? "",
      })
    }
    const onOver = (e: MouseEvent) => {
      const t = e.target as Element | null
      if (t?.closest("[data-highlight-ui]")) return
      const el = t?.closest("[data-block]") ?? null
      if (!el || !el.getAttribute("data-block")) return
      current = el
      setCopied(false)
      measure(el)
    }
    const onMove = () => current && measure(current)
    document.addEventListener("mouseover", onOver)
    window.addEventListener("scroll", onMove, true)
    window.addEventListener("resize", onMove)
    return () => {
      document.removeEventListener("mouseover", onOver)
      window.removeEventListener("scroll", onMove, true)
      window.removeEventListener("resize", onMove)
    }
  }, [on])

  // «Click to update»: the core gets the address of the block (the bar under the preview) and the wish to open its window of a task. The
  // clipboard is not touched: the window of the core shows the address and lets it be copied.
  const update = useCallback(() => {
    if (!target || !parent) return
    const msg = { address: addressText(target), page: target.page, file: target.file, bid: target.bid, kind: target.kind }
    const win = parent.source as WindowProxy
    win.postMessage({ type: "fractera:block", ...msg }, parent.origin)
    win.postMessage({ type: "fractera:update", ...msg }, parent.origin)
    setCopied(true)
  }, [target, parent])

  const flashFrame = flash && (
    <div
      aria-hidden
      data-highlight-flash={flash.fading ? "fading" : "on"}
      className="pointer-events-none fixed rounded-sm border-2 border-primary shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_25%,transparent)] transition-opacity"
      style={{
        top: flash.rect.top - 2, left: flash.rect.left - 2, width: flash.rect.width + 4, height: flash.rect.height + 4,
        zIndex: 2147483000, opacity: flash.fading ? 0 : 1, transitionDuration: `${FADE_MS}ms`,
      }}
    />
  )

  if (!on || !target) return flashFrame ? <div data-highlight-ui>{flashFrame}</div> : null
  const { rect } = target
  return (
    <div data-highlight-ui>
      {flashFrame}
      <div
        aria-hidden
        className="pointer-events-none fixed rounded-sm border-2 border-primary"
        style={{ top: rect.top - 2, left: rect.left - 2, width: rect.width + 4, height: rect.height + 4, zIndex: 2147483000 }}
      />
      <div
        className="fixed flex items-center gap-2 rounded-md bg-primary px-2 py-1 text-xs text-primary-foreground shadow"
        style={{ top: Math.max(4, rect.top - 30), left: Math.max(4, rect.left), zIndex: 2147483001 }}
      >
        <span className="font-mono">{target.kind} · {target.bid}</span>
        <Button variant="bare" size="bare" type="button" onClick={update} className="rounded bg-primary-foreground/15 px-1.5 py-0.5 hover:bg-primary-foreground/25" data-highlight-update>
          {copied ? "Opened in the core" : "Click to update"}
        </Button>
      </div>
    </div>
  )
}
