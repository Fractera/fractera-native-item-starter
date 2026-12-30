// The design of the project: TYPES AND DEFAULTS, pure data without `fs` and env, safe to import anywhere.
// The owner's live choice is in `DESIGN-CONFIG/design-config.json`, read by `config/design-config.ts` and applied without a rebuild.
// 🔒 All values here are empty. The real defaults live in the CSS of the project theme, with a dark variant of each color.
// A copy here would silently drift from the theme. Empty means the theme's value is used; a setting replaces it only where the owner set one.

/** Color roles. The names match the theme tokens, so a replacement is direct. */
export type ColorRole =
  | "primary"
  | "secondary"
  | "accent"
  | "background"
  | "foreground"
  | "muted"
  | "border"
  | "destructive"
  // Five colors of the chart series.
  // 🔒 The role name matches the token name, the hyphen is required: `lib/design-css.ts` prints `--${role}` and the charts read `var(--chart-1)`.
  // A role `chart1` would give `--chart1`, which nobody reads, and the owner's color would silently not appear.
  // 🔒 They have no `-foreground` pair, so `PAIRED` in `lib/design-css.ts` does not list them: no text is written on top of a chart series.
  | "chart-1"
  | "chart-2"
  | "chart-3"
  | "chart-4"
  | "chart-5"
  // Two states: "it failed" and "recording is on".
  // 🔒 They do not replace `destructive`: a warning in the delete color would say that something cannot be undone.
  // 🔒 They have no `-foreground` pair: these colors write text, they do not fill a surface under it.
  | "warning"
  | "recording"
  // Surfaces and the focus ring: the theme declares them, and a design skill's prototype can set them.
  | "card"
  | "popover"
  | "input"
  | "ring"

/** Font roles: headings, body text, monospace. */
export type FontRole = "heading" | "body" | "mono"

export type DesignConfig = {
  /**
   * Colors by role. A value is any CSS notation (`#0b0f19`, `oklch(0.2 0 0)`) and goes into the variable as is:
   * a check by parsing the string would forbid many valid forms.
   *
   * `light` and `dark` are different values of one role. The theme switches by the class `.dark`,
   * and a color set once is almost always wrong on the other theme: dark text on a dark background disappears.
   */
  colors: { light: Partial<Record<ColorRole, string>>; dark: Partial<Record<ColorRole, string>> }

  /**
   * Fonts. `family` goes into `font-family`; `import` is the address to load an external font.
   *
   * 🔒 The address is stored apart from the name: a joined string `@import url(…); font-family: …`
   * would go into `font-family` as a whole, with the address.
   */
  fonts: Partial<Record<FontRole, { family: string; import?: string }>>

  /** Text scale: a multiplier for the whole set, and the line height. */
  type: {
    scale?: number
    leading?: number
    /** Weight of the page headings (H1, hero, content H2), 300…900 in hundreds. The theme's weight is 700. */
    headingWeight?: number
  }

  /** Shapes and spacing: rounding, border, density, width of the content column and of the first screen. */
  shape: {
    radius?: string
    borderWidth?: string
    /** A multiplier of the air on pages. 1 is the project's density. */
    spaceScale?: number
    appWidth?: string
    heroWidth?: string
    /** Elevation of cards: a preset, not a free shadow string (a free one is a way to break the page). */
    shadow?: "none" | "soft" | "medium" | "strong"
  }

  /** How fast the interface moves: every Tailwind `transition` without its own duration follows it. */
  motion?: { speed?: "none" | "fast" | "normal" | "slow" }
  /**
   * The centered first screen: the largest width, and the heading size on a phone, a tablet and a computer,
   * in pixels. The values are read from the design file and apply without a rebuild.
   */
  blocks?: { heroOneWidth?: number; heroOneSize?: { mobile?: number; tablet?: number; desktop?: number } }

}

export const DEFAULT_DESIGN_CONFIG: DesignConfig = {
  colors: { light: {}, dark: {} },
  fonts: {},
  type: {},
  shape: {},
}

/** Whether the whole setting is empty, that is, the design was not touched. */
export function isDesignConfigEmpty(cfg: DesignConfig): boolean {
  return (
    Object.keys(cfg.colors?.light ?? {}).length === 0 &&
    Object.keys(cfg.colors?.dark ?? {}).length === 0 &&
    Object.keys(cfg.fonts ?? {}).length === 0 &&
    Object.keys(cfg.type ?? {}).length === 0 &&
    Object.keys(cfg.shape ?? {}).length === 0 &&
    Object.keys(cfg.motion ?? {}).length === 0 &&
    Object.keys(cfg.blocks ?? {}).length === 0
  )
}
