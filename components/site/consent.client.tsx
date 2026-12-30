"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"

const KEY = "fractera-cookie-consent"
const ASK = "ask-about-cookies"
type Answer = "accepted" | "declined"

const kept = (): string | null => { try { return localStorage.getItem(KEY) } catch { return null } }

function measure(id: string) {
  if (document.getElementById("analytics")) return
  const w = window as unknown as { dataLayer?: unknown[] }
  w.dataLayer = w.dataLayer ?? []
  function gtag(..._words: unknown[]) { w.dataLayer!.push(arguments) } // Google reads the arguments object itself, not a list
  gtag("js", new Date()) // @person — the visitor's own device tells Google its hour
  gtag("config", id)
  document.head.append(Object.assign(document.createElement("script"), { id: "analytics", async: true, src: `https://www.googletagmanager.com/gtag/js?id=${id}` }))
}

/** The question about cookies: only a site that measures its visits asks it, and before «Accept» nothing of Google is loaded. */
export function Consent({ id }: { id: string }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (kept() === "accepted") measure(id)
    else if (kept() !== "declined") setOpen(true)
    const ask = () => setOpen(true)
    window.addEventListener(ASK, ask)
    return () => window.removeEventListener(ASK, ask)
  }, [id])
  if (!open) return null
  const answer = (a: Answer) => {
    try { localStorage.setItem(KEY, a) } catch { /* a browser that keeps nothing is asked again */ }
    if (a === "accepted") measure(id)
    setOpen(false)
  }
  return (
    <section data-block="dhq8t" data-cookie-strip aria-label="Cookies" className="fixed inset-x-0 bottom-0 z-40 border-t bg-card font-sans text-sm shadow-lg">
      <div data-block="mjswg" className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 sm:px-6 lg:px-8">
        <span className="min-w-56 flex-1">May this site measure its visits? <a href="/cookies" className="underline underline-offset-2">Cookies</a></span>
        <span className="flex gap-2">
          <Button variant="outline" className="h-10 px-4" onClick={() => answer("declined")}>Decline</Button>
          <Button variant="outline" className="h-10 px-4" onClick={() => answer("accepted")}>Accept</Button>
        </span>
      </div>
    </section>
  )
}

export function CookieSettings() {
  return <Button variant="bare" size="bare" className="min-h-10 rounded-none text-[length:inherit] font-normal hover:underline" onClick={() => window.dispatchEvent(new Event(ASK))}>Cookie settings</Button>
}
