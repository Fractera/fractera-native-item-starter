import "../styles/index.css"
import type { Metadata, Viewport } from "next"
import { Consent } from "@/components/site/consent.client"
import { CoreBridge } from "@/components/site/core-bridge.client"
import { constructMetadata } from "@/lib/construct-metadata"
import { buildDesignCss } from "@/lib/design-css"
import { fontVariables } from "@/lib/fonts"
import { siteFrame } from "@/lib/site/site"

export const metadata: Metadata = constructMetadata()
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b1220" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { css, fontLinks } = buildDesignCss(), { analytics } = siteFrame()
  return (
    <html lang="en" className={fontVariables}>
      <head>
        {fontLinks.map((href) => <link key={href} rel="stylesheet" href={href} />)}
        {css && <style id="own-design" dangerouslySetInnerHTML={{ __html: css }} />}
      </head>
      <body>
        {children}
        {analytics && <Consent id={analytics} />}
        <CoreBridge />
      </body>
    </html>
  )
}
