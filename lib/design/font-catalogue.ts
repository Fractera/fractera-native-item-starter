// The font catalogue: data about the fonts the project can use.

// The font catalogue: where the fonts come from, where they live and how they are connected.
// 🔒 A list, not an input field: a typed name fails silently with a typo, a missing alphabet or a forgotten file address.
// 🔒 The families come from Google Fonts (OFL or Apache), but the node serves the files itself, so pages keep their fonts without internet.
// The visitor's address does not go to Google (GDPR, LG München I, 3 O 17493/20). `scripts/local-fonts.mjs` fills `public/fonts/` before a build.
// The file table is `lib/design/local-fonts.json`: a family name here and there must match letter by letter.

export type FontAlphabet = "latin" | "cyrillic" | "greek" | "arabic" | "cjk";

export type FontEntry = {
  /** Family name, goes into `font-family` as it is. */
  family: string;
  /** Stylesheet address on our own server (`/fonts/<slug>.css`). Empty = system font, nothing is loaded. */
  import?: string;
  /** Which alphabets the font covers. */
  alphabets: FontAlphabet[];
  /** Character: what this font suits. */
  kind: "sans" | "serif" | "mono";
};

/**
 * 🔒 The system set comes first and loads nothing: it uses the font already on the device, sends nothing outside and shows text in the first
 * frame.
 * It is the best choice for most projects. Placed lower, the list would read as "choose what to load the page with".
 */
export const SYSTEM_STACK: Record<FontEntry["kind"], string> = {
  sans: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
};

const local = (slug: string) => `/fonts/${slug}.css`;

export const FONT_CATALOGUE: FontEntry[] = [
  // ── No loading ───────────────────────────────────────────────────────────
  { family: SYSTEM_STACK.sans, alphabets: ["latin", "cyrillic", "greek"], kind: "sans" },
  { family: SYSTEM_STACK.serif, alphabets: ["latin", "cyrillic", "greek"], kind: "serif" },
  { family: SYSTEM_STACK.mono, alphabets: ["latin", "cyrillic"], kind: "mono" },

  // ── Sans serif ───────────────────────────────────────────────────────────
  { family: "Inter", import: local("inter"), alphabets: ["latin", "cyrillic", "greek"], kind: "sans" },
  { family: "Manrope", import: local("manrope"), alphabets: ["latin", "cyrillic", "greek"], kind: "sans" },
  { family: "Montserrat", import: local("montserrat"), alphabets: ["latin", "cyrillic"], kind: "sans" },
  { family: "Rubik", import: local("rubik"), alphabets: ["latin", "cyrillic", "arabic"], kind: "sans" },
  { family: "Noto Sans", import: local("noto-sans"), alphabets: ["latin", "cyrillic", "greek"], kind: "sans" },

  // ── Serif ────────────────────────────────────────────────────────────────
  { family: "Playfair Display", import: local("playfair-display"), alphabets: ["latin", "cyrillic"], kind: "serif" },
  { family: "Merriweather", import: local("merriweather"), alphabets: ["latin", "cyrillic"], kind: "serif" },
  { family: "Lora", import: local("lora"), alphabets: ["latin", "cyrillic"], kind: "serif" },
  { family: "Source Serif 4", import: local("source-serif-4"), alphabets: ["latin", "cyrillic", "greek"], kind: "serif" },

  // ── Monospace ────────────────────────────────────────────────────────────
  { family: "JetBrains Mono", import: local("jetbrains-mono"), alphabets: ["latin", "cyrillic", "greek"], kind: "mono" },
  { family: "IBM Plex Mono", import: local("ibm-plex-mono"), alphabets: ["latin", "cyrillic"], kind: "mono" },
];

/** Is it a system option, with no loading and no requests outside? */
export function isSystemFont(family: string): boolean {
  return Object.values(SYSTEM_STACK).includes(family);
}
