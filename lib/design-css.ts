import "server-only"
import { getDesignConfig } from "@/config/design-config"
import { isDesignConfigEmpty, type DesignConfig } from "@/config/design-config.defaults"
import LOCAL_FONTS from "@/lib/design/local-fonts.json"

// The owner's design settings become CSS rules that override the project's theme.
// 🔒 Override, never replace the theme: it holds dozens of tokens in two variants, and the owner changes only a few. The rest stays as it was.
// 🔒 The CSS is built at render and never stored next to the settings: two sources of one fact drift apart silently.
// The build costs a fraction of a millisecond per request, and `cache()` in the reader runs it once per render pass.
// 🔒 Values are not parsed, only checked for safety: a colour has too many valid forms. Characters that close a rule and open another are refused.

/**
 * Is the value safe to put into a variable?
 * The path from the settings ends in `<style>`: a value with `}` or `<` inside could add anything to the page.
 * Such values are dropped silently: there is no safe default to use here, and one setting is no reason to crash.
 */
function safe(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "" && !/[{}<>;]/.test(value)
}

/**
 * Brightness of a colour, from 0 (black) to 1 (white). `null` if it cannot be parsed.
 * 🔒 Only `#hex` is parsed: the browser's colour picker gives this form. Other forms come from hand edits, and no text colour is chosen for them.
 * The formula follows perception (Rec. 709), not the mean of the three channels: the mean would call a blue button light.
 */
function luminance(hex: string): number | null {
  const m = hex.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (!m) return null
  const h = m[1].length === 3 ? m[1].split("").map(c => c + c).join("") : m[1]
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Colours that have a paired text colour on top of them: exactly the theme roles declared together with `--…-foreground`. */
const PAIRED = new Set(["primary", "secondary", "accent", "destructive", "muted", "card", "popover"])

/**
 * The `--role: value;` lines for one theme, together with the paired text colour.
 * 🔒 The text colour is computed, not asked: a light brand colour with the old white text gives a button with an invisible label.
 * A brightness threshold answers "black or white" clearly.
 */
function colorVars(map: Record<string, string | undefined>): string[] {
  const out: string[] = []
  for (const [role, v] of Object.entries(map)) {
    if (!safe(v)) continue
    out.push(`  --${role}: ${v};`)
    if (!PAIRED.has(role)) continue
    const l = luminance(v)
    if (l === null) continue
    // The threshold is 0.6, not 0.5: white text gets lost on middle tones earlier than black text does.
    out.push(`  --${role}-foreground: ${l > 0.6 ? "oklch(0.145 0 0)" : "oklch(0.985 0 0)"};`)
  }
  return out
}

/**
 * The full text of the rules and the list of font addresses on our own server.
 * 🔒 Font addresses are returned separately, not as `@import`: the browser finds an `@import` in `<style>` only after it parses the styles.
 * It sees a `<link>` in the head at once and loads it in parallel. The difference is a whole network round trip on the first paint.
 */
/**
 * Where the tokens apply. By default it is the whole site (`:root` and `.dark`).
 * A design prototype gets its own copy that works only on its page: `:root:has([data-prototype="<id>"])`.
 * It is the same root, so the site's header and footer also take the prototype's look there, and other pages do not see it.
 * A selector with `:has` is stronger than plain `:root`, so the copy overrides the element's design whatever the order of loading.
 */
export type DesignScope = { root: string; dark: string }
export const SITE_SCOPE: DesignScope = { root: ":root", dark: ".dark" }
export const prototypeScope = (id: string): DesignScope => ({
  root: `:root:has([data-prototype="${id}"])`,
  dark: `:root.dark:has([data-prototype="${id}"])`,
})

/** Card shadow has four levels: a free shadow string would be a way to break the page. */
const SHADOW: Record<string, string> = {
  none: "none",
  soft: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  medium: "0 4px 12px -2px rgb(0 0 0 / 0.10), 0 2px 4px -2px rgb(0 0 0 / 0.06)",
  strong: "0 12px 32px -8px rgb(0 0 0 / 0.18), 0 4px 8px -4px rgb(0 0 0 / 0.08)",
}
/** Interface speed: a Tailwind 4 variable read by each `transition` that has no duration of its own. */
const SPEED: Record<string, string> = { none: "0ms", fast: "100ms", normal: "150ms", slow: "300ms" }

export function buildDesignCss(cfg: DesignConfig = getDesignConfig(), scope: DesignScope = SITE_SCOPE): {
  css: string
  fontLinks: string[]
} {
  if (isDesignConfigEmpty(cfg)) return { css: "", fontLinks: [] }

  const rules: string[] = []
  const fontLinks: string[] = []

  // ── Colours ──────────────────────────────────────────────────────────────────
  const light = colorVars(cfg.colors?.light ?? {})
  const dark = colorVars(cfg.colors?.dark ?? {})

  // ── Fonts, scale, shapes: none of this depends on the theme, so it lives in the light rule
  const root: string[] = [...light]

  // 🔒 Variable names come from a table, not from `--font-${role}`: that gives `--font-mono`, a name the Tailwind theme already uses.
  // Such a clash does not fail and is not seen in the code: the lower rule wins, and which one is lower depends on the build order.
  const FONT_VAR: Record<string, string> = {
    heading: "--font-heading",
    body: "--font-body",
    mono: "--font-mono-user",
  }

  for (const [role, font] of Object.entries(cfg.fonts ?? {})) {
    const varName = FONT_VAR[role]
    if (!varName || !font || !safe(font.family)) continue
    // 🔒 Quotes go around one name, never around a stack. Without quotes "Playfair Display" splits into two words, and the browser seeks "Playfair".
    // A system option is a comma list (`system-ui, -apple-system, 'Segoe UI', …`). Quotes make it one missing name,
    // and the page silently falls back to the browser's default font, exactly where "system" was chosen.
    const value = font.family.includes(",") ? font.family : `"${font.family}"`
    root.push(`  ${varName}: ${value};`)
    // 🔒 Our own server gives the font. The files are in `public/fonts/` (`scripts/local-fonts.mjs`), the table is `lib/design/local-fonts.json`.
    // The family is found by name, not by `import`: saved settings may hold a Google address there, and it is not read.
    // A family that is not in the table gets no link, and the fallback system font works: the page never goes to another server for a font.
    const local = LOCAL_FONTS.fonts.find(f => f.family === font.family)
    if (local) fontLinks.push(`/fonts/${local.slug}.css`)
  }

  // The scale multiplier is one number for all text: the typography primitive counts sizes from it.
  // The limits are strict: outside them text is unreadable or breaks the layout, and the owner sees it only after opening each page.
  if (typeof cfg.type?.scale === "number" && cfg.type.scale >= 0.75 && cfg.type.scale <= 1.5) {
    root.push(`  --type-scale: ${cfg.type.scale};`)
  }
  if (typeof cfg.type?.leading === "number" && cfg.type.leading >= 1 && cfg.type.leading <= 2.2) {
    root.push(`  --type-leading: ${cfg.type.leading};`)
  }

  // Density works like the text scale: one number moves the spacing on all pages and keeps the difference between content and work screens.
  // Below 0.5 the page sticks together, above 2 it falls apart.
  if (typeof cfg.shape?.spaceScale === "number" && cfg.shape.spaceScale >= 0.5 && cfg.shape.spaceScale <= 2) {
    root.push(`  --space-scale: ${cfg.shape.spaceScale};`)
  }

  if (safe(cfg.shape?.radius)) root.push(`  --radius: ${cfg.shape.radius};`)
  if (safe(cfg.shape?.borderWidth)) root.push(`  --border-width: ${cfg.shape.borderWidth};`)
  if (safe(cfg.shape?.appWidth)) root.push(`  --app-w: ${cfg.shape.appWidth};`)
  if (safe(cfg.shape?.heroWidth)) root.push(`  --hero-w: ${cfg.shape.heroWidth};`)

  // Card surfaces, speed, heading weight. Levels and limits work as in the scales above.
  const shadow = cfg.shape?.shadow
  if (shadow && SHADOW[shadow]) root.push(`  --card-shadow: ${SHADOW[shadow]};`)
  const speed = cfg.motion?.speed
  if (speed && SPEED[speed]) root.push(`  --default-transition-duration: ${SPEED[speed]};`)
  const weight = cfg.type?.headingWeight
  if (typeof weight === "number" && weight >= 300 && weight <= 900 && weight % 100 === 0) root.push(`  --heading-weight: ${weight};`)

  // First screen settings, for the centred first screen. `blocks` is the name of this data in CONFIG.
  // The owner's pixels become rem with the common font multiplier, so `--type-scale` still moves this heading too.
  // Outside the limits the page breaks.
  const w = cfg.blocks?.heroOneWidth
  if (typeof w === "number" && w >= 600 && w <= 2400) root.push(`  --hero-one-w: ${w}px;`)
  const size = cfg.blocks?.heroOneSize ?? {}
  const SIZE_VAR = { mobile: "--fs-hero-one", tablet: "--fs-hero-one-md", desktop: "--fs-hero-one-lg" } as const
  for (const [k, v] of Object.entries(SIZE_VAR)) {
    const px = size[k as keyof typeof SIZE_VAR]
    if (typeof px === "number" && px >= 12 && px <= 120) root.push(`  ${v}: calc(${+(px / 16).toFixed(4)}rem * var(--type-scale));`)
  }

  if (root.length) rules.push(`${scope.root} {\n${root.join("\n")}\n}`)

  // 🔒 The dark theme is a separate block with colours only. An inline script sets the `.dark` class.
  // Font, radius and width do not depend on the theme: they are already in `:root` and are inherited.
  if (dark.length) rules.push(`${scope.dark} {\n${dark.join("\n")}\n}`)

  return { css: rules.join("\n\n"), fontLinks: [...new Set(fontLinks)] }
}
