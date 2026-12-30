import localFont from "next/font/local"

// The two faces of the guide lie in the packages of the element: a build asks nobody outside for a font, and a page asks this site alone.
const paper = localFont({
  src: "../node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-opsz-normal.woff2",
  variable: "--font-paper", weight: "200 900", display: "swap", adjustFontFallback: "Times New Roman",
})
const code = localFont({
  src: "../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-code", weight: "100 800", display: "swap", preload: false, adjustFontFallback: false,
})

export const fontVariables = `${paper.variable} ${code.variable}`
