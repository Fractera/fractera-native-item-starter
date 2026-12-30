// The data shape of `DESIGN-CONFIG/design-config.json`.
// 🔒 A color is not checked by parsing: it goes into a CSS variable as is, and there are many valid forms: `#0b0f19`, `oklch(0.2 0 0)`,
// `rgb(…)`, `color-mix(…)`. A wrong color shows on the first page, while a wrong TYPE breaks the render.
// All branches are optional: an empty setting means the project's theme is used. The design defaults live in the theme CSS.

import { z } from "zod";
import type { DesignConfig } from "./design-config.defaults";

const colorRoles = z.looseObject({
  primary: z.string().optional(),
  secondary: z.string().optional(),
  accent: z.string().optional(),
  background: z.string().optional(),
  foreground: z.string().optional(),
  muted: z.string().optional(),
  border: z.string().optional(),
  destructive: z.string().optional(),
  // Surfaces and the focus ring.
  card: z.string().optional(),
  popover: z.string().optional(),
  input: z.string().optional(),
  ring: z.string().optional(),
});

const fontRole = z.looseObject({
  family: z.string(),
  /** The load address is stored apart from the name: a joined string would go into `font-family` as a whole. */
  import: z.string().optional(),
});

export const designConfigSchema = z.looseObject({
  colors: z.looseObject({ light: colorRoles, dark: colorRoles }),
  fonts: z.looseObject({
    heading: fontRole.optional(),
    body: fontRole.optional(),
    mono: fontRole.optional(),
  }),
  type: z.looseObject({
    scale: z.number().optional(),
    leading: z.number().optional(),
    headingWeight: z.number().optional(),
  }),
  shape: z.looseObject({
    radius: z.string().optional(),
    borderWidth: z.string().optional(),
    spaceScale: z.number().optional(),
    appWidth: z.string().optional(),
    heroWidth: z.string().optional(),
    // Elevation of cards: a preset, never a free shadow string.
    shadow: z.enum(["none", "soft", "medium", "strong"]).optional(),
  }),
  // The speed of the interface.
  motion: z.looseObject({ speed: z.enum(["none", "fast", "normal", "slow"]).optional() }).optional(),
  // The settings of the centered first screen, in pixels (`blocks` is the name of this branch in the data).
  blocks: z
    .looseObject({
      heroOneWidth: z.number().optional(),
      heroOneSize: z.looseObject({ mobile: z.number().optional(), tablet: z.number().optional(), desktop: z.number().optional() }).optional(),
    })
    .optional(),
});

export const __designConfigSchemaMatchesType: z.infer<
  typeof designConfigSchema
> extends DesignConfig
  ? true
  : never = true;
