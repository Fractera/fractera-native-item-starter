// Site configuration: types and defaults only (pure data, no fs, no env reads).
//
// This file is safe to import from anywhere (server or client): it holds the AppConfig
// shape and the committed Fractera defaults that seed a fresh server. The live config is
// a runtime JSON file on disk, read by config/app-config.ts (server only). Changing it in
// Admin -> Site Settings updates branding, SEO and PWA without a rebuild (no NEXT_PUBLIC bake-in).
//
// Image fields hold object-storage references (media URLs or an icon-set id); the defaults below are static public/ paths.

export type ImageFormat = "png" | "jpg" | "jpeg" | "webp" | "avif" | "svg" | "gif";

// The image slots of the settings. ✗ Do not bring back `chatbot-dark` / `chatbot-light`: nothing reads them.
export type RegularImageType =
  | "ogImage"
  | "loading-dark"
  | "loading-light"
  | "notFound-dark"
  | "notFound-light"
  | "error500-dark"
  | "error500-light"
  | "homePage-dark"
  | "homePage-light";

export type AllImageTypes = RegularImageType | "logo";

export interface AuthorConfig {
  name: string;
  email?: string;
  twitter?: string;
  linkedin?: string;
  facebook?: string;
  url?: string;
  jobTitle?: string;
  bio?: string;
  image?: string;
}

export interface SocialConfig {
  twitter?: string;
  github?: string;
  linkedin?: string;
  facebook?: string;
}

/**
 * One social network is a record of its own, not a key in a closed set.
 * Each network has its own address rule: `t.me/<username>`, `wa.me/<number>`, a personal LinkedIn profile is `/in/`, not `/company/`.
 * So the record carries the rule with the value: the address is computed, not guessed.
 */
export interface SocialLink {
  /** The permanent id of the record: the order and the icon depend on it. */
  id: string;
  /** The canonical name of the network: "Telegram", "X", "LinkedIn". The model suggests it. */
  name: string;
  /**
   * The rule that builds the address: `https://t.me/{value}`.
   * With no placeholder, `urlTemplate` is already the full address and `value` is not used.
   * This is for a network with no predictable form of a profile address.
   */
  urlTemplate: string;
  /** What the owner typed: a username, a number, a full address. */
  value: string;
  /**
   * An icon stored in the project (`/api/media/<id>/file`), not a link to another host: the page must work offline.
   * A record with no icon is valid.
   */
  icon?: string;
}

export type ContentType = "website" | "article" | "blog" | "product" | "documentation";
export type OpenGraphTypeConfig = ContentType | "profile" | "video.other";

// A generated PWA/favicon icon set, produced by the Data service (POST /media/generate-icons)
// from one square logo. `files` maps logical names (favicon_ico, icon_192, ...) to the
// per-file path the icons-serving route resolves. `id` is the icon_set row id.
export interface IconSet {
  id: string;
  files: Record<string, string>;
}

export interface AppConfig {
  name: string;
  short_name: string;
  description: string;
  url: string;
  manifest: string;
  mailSupport: string;
  lang: string;

  // Object-storage references (media URL like /api/media/{id}/file) or null when unset.
  images: Record<RegularImageType, string | null>;
  logo: string | null;
  /** A square mark for the tab icon and the app icons. When empty, the icons come from `logo`. */
  iconMark?: string | null;

  // Individual icon URLs (used when no generated set is present).
  icons: {
    faviconAny?: string;
    icon32?: string;
    icon48?: string;
    icon192?: string;
    icon512?: string;
    icon512Maskable?: string;
    appleTouch?: string;
  };
  // A generated set takes precedence over `icons` for manifest + <head> links.
  iconSet: IconSet | null;

  pwa: {
    themeColor: string;
    backgroundColor: string;
    startUrl: string;
    display: "fullscreen" | "standalone" | "minimal-ui" | "browser";
    scope?: string;
    orientation?: "any" | "portrait-primary" | "landscape-primary";
  };
  themeColors: { light: string; dark: string };

  seo: {
    indexing: "allow" | "disallow";
    titleTemplate?: string;
    robotsIndex: boolean;
    robotsFollow: boolean;
    keywords?: string;
    canonicalBase?: string;
    sitemapUrl?: string;
    disallowPaths?: string[];
    locales?: string[];
    defaultLocale?: string;
    googleVerification?: string;
    yandexVerification?: string;
    social: SocialConfig;
    /**
     * An open list of networks. When it is absent, the four keys of `social` above work.
     * An empty list means that there are no networks.
     */
    socialLinks?: SocialLink[];
  };

  og: {
    type: OpenGraphTypeConfig;
    locale?: string;
    siteName?: string;
    imageWidth: number;
    imageHeight: number;
  };

  author: AuthorConfig;
  analytics: { googleAnalyticsId?: string; enabled: boolean };
  jsonLd: { website: boolean; organization: boolean; localBusiness: boolean };
  geo: {
    address?: string;
    city?: string;
    country?: string;
    postalCode?: string;
    phone?: string;
    latitude?: string;
    longitude?: string;
    hours?: string;
  };
  // The currency of the shop, one for the whole site, ISO-4217 (`USD`, `EUR`, `RUB`).
  // 🔒 It is a setting: shops differ, a price with no currency means nothing, and search engines reject product markup with no `priceCurrency`.
  commerce: { currency: string };
  // The owner's time zone, an IANA name: `Europe/Madrid`, `America/Chicago`.
  // 🔒 It is a setting: the server lives in UTC, and no browser or messenger reports the zone to it.
  // Without it "remind me tomorrow at ten" comes by Greenwich time. Empty is a valid state.
  timezone: string;
}

// The defaults of the site settings.

export const DEFAULT_APP_CONFIG: AppConfig = {
  // These defaults ship with the starter and are what a fresh server serves until
  // its owner saves settings in the panel once. They must therefore describe the
  // product as it is now.
  name: "Fractera — Agentic Engineering Infrastructure",
  short_name: "Fractera",
  description:
    "Agentic Engineering Infrastructure — your own server, your own code, run and configured from one control panel.",
  // 🔒 Empty on purpose. The address is a fact of the deploy: the server knows it, the author of the starter does not.
  // A missing canonical is harmless. A wrong one gives all the weight to another domain and drops the owner's site from the search index.
  url: "",
  manifest: "/manifest.webmanifest",
  mailSupport: "admin@fractera.ai",
  lang: "en",

  // 🔒 The placeholder pages have pictures from the start: a mark in two tones, and a home picture that is kept in git.
  // The owner's own upload writes a storage URL here, and it replaces these paths with no rebuild.
  // `ogImage` stays empty on purpose: a Fractera mark in the link preview of another site would name the wrong author.
  images: {
    ogImage: null,
    "loading-dark": "/placeholders/logo-dark.png",
    "loading-light": "/placeholders/logo-light.png",
    "notFound-dark": "/placeholders/logo-dark.png",
    "notFound-light": "/placeholders/logo-light.png",
    "error500-dark": "/placeholders/logo-dark.png",
    "error500-light": "/placeholders/logo-light.png",
    "homePage-dark": "/placeholders/home.jpg",
    "homePage-light": "/placeholders/home.jpg",
  },
  logo: null,

  // 🔒 The starting icons exist from the start: a manifest with no icons means that the app cannot be installed.
  // The files are a neutral geometric placeholder (`npm run icons:default`), with no letters and no logo, so nobody takes them for a brand.
  // The owner's image is cut into `iconSet`, and that set replaces these values.
  icons: {
    faviconAny: "/favicon.ico",
    icon32: "/icons/favicon-32.png",
    icon48: "/icons/favicon-48.png",
    icon192: "/icons/icon-192.png",
    icon512: "/icons/icon-512.png",
    icon512Maskable: "/icons/icon-512-maskable.png",
    appleTouch: "/icons/apple-touch-icon.png",
  },
  iconSet: null,

  pwa: {
    themeColor: "#ffffff",
    backgroundColor: "#ffffff",
    startUrl: "/",
    display: "standalone",
    scope: "/",
    orientation: "portrait-primary",
  },
  themeColors: { light: "#ffffff", dark: "#09090b" },

  seo: {
    indexing: "allow",
    titleTemplate: "%s | Fractera",
    robotsIndex: true,
    robotsFollow: true,
    keywords: undefined,
    canonicalBase: undefined,
    sitemapUrl: undefined,
    // /_next stays open: it holds the CSS and JS of the pages, and Google says that blocked files make a page "harder … to understand".
    disallowPaths: ["/api", "/api/*"],
    locales: ["en"],
    defaultLocale: "en",
    googleVerification: undefined,
    yandexVerification: undefined,
    social: { twitter: undefined, github: undefined, linkedin: undefined, facebook: undefined },
    // 🔒 The default here is `undefined`: an absent list means that the owner said nothing, and an empty list is already an answer.
    // `deepMerge(defaults, file)` always adds the default, so `[]` would hide the four old keys of `social` in every project, silently.
    // The key is still named here: the schema is made from the defaults, and the first save would drop a field that is not named at all.
    socialLinks: undefined,
  },

  og: { type: "website", locale: undefined, siteName: "Fractera", imageWidth: 1200, imageHeight: 630 },

  author: { name: "Fractera", email: "admin@fractera.ai", url: undefined },
  analytics: { googleAnalyticsId: undefined, enabled: false },
  jsonLd: { website: true, organization: true, localBusiness: false },
  geo: {},
  commerce: { currency: "USD" },
  timezone: "",
};

// ---- pure getters (take a config object; safe on client or server) ------------------

export function getImagePath(cfg: AppConfig, t: RegularImageType): string | null {
  return cfg.images[t] ?? null;
}
export function getOgImagePath(cfg: AppConfig): string | null {
  return cfg.images.ogImage ?? null;
}
export function getLogoPath(cfg: AppConfig): string | null {
  return cfg.logo ?? null;
}

// The owner's custom brand name, or null when they have not set one (the shipped defaults
// count as "unset"). Callers show the "Your Company App" placeholder on null. Prefers the
// short wordmark; falls back to the longer App name if only that was changed.
export function resolveBrandName(cfg: AppConfig): string | null {
  if (cfg.short_name && cfg.short_name !== DEFAULT_APP_CONFIG.short_name) return cfg.short_name;
  if (cfg.name && cfg.name !== DEFAULT_APP_CONFIG.name) return cfg.name;
  return null;
}

// Resolve a generated icon URL by logical name (e.g. "icon_192") to its serving URL, or null.
export function iconUrl(cfg: AppConfig, name: string): string | null {
  const rel = cfg.iconSet?.files?.[name];
  if (!cfg.iconSet || !rel) return null;
  const file = rel.split("/").pop() ?? rel;
  return `/api/media/icons/${cfg.iconSet.id}/file/${file}`;
}

/**
 * A value inside an address: only what is really dangerous is encoded.
 * 🔒 `encodeURIComponent` breaks phone numbers: `+79161234567` becomes `wa.me/%2B79161234567`, a link that looks right and does not work.
 * So `+` and `@` are restored. A space, a slash, `?` and `#` stay encoded: they would lead the link to another place.
 */
function encodeValue(v: string): string {
  return encodeURIComponent(v).replace(/%2B/g, "+").replace(/%40/g, "@");
}

/** The ready address of a record: the rule plus the value. */
export function socialHref(link: SocialLink): string {
  const v = link.value.trim().replace(/^@/, "");
  if (!link.urlTemplate.includes("{value}")) return link.urlTemplate;
  return link.urlTemplate.replace("{value}", encodeValue(v));
}

/**
 * The list of networks to show. This is the only place that decides what to show.
 * 🔒 The old keys are read exactly as before, with their oddities: LinkedIn gets `/company/`, wrong for a personal profile.
 * ✗ Do not fix that rule: live servers hold values made for it, and a change would silently move a live link.
 * New records get their rule from the model and do not have this oddity.
 */
export function resolveSocialLinks(seo: { social?: SocialConfig; socialLinks?: SocialLink[] } | undefined): SocialLink[] {
  if (!seo) return [];
  // 🔒 An absent list and an empty list are different states. An empty list means "I have no networks".
  // ✗ Do not test `socialLinks?.length`: the four old links would come back after the owner removes all records.
  if (Array.isArray(seo.socialLinks)) return seo.socialLinks;
  const s = seo.social;
  if (!s) return [];
  const out: SocialLink[] = [];
  const legacy = (id: string, name: string, value: string | undefined, template: string) => {
    if (!value) return;
    out.push({
      id,
      name,
      value,
      urlTemplate: value.startsWith("http") ? value : template,
      icon: undefined,
    });
  };
  legacy("github", "GitHub", s.github, "https://github.com/{value}");
  legacy("twitter", "X", s.twitter, "https://twitter.com/{value}");
  legacy("linkedin", "LinkedIn", s.linkedin, "https://linkedin.com/company/{value}");
  legacy("facebook", "Facebook", s.facebook, "https://facebook.com/{value}");
  return out;
}

/**
 * The handle for the Twitter/X card, from one source.
 * First the old key `seo.social.twitter`, which live projects have filled.
 * Then the first record whose address leads to X: without this, the card silently loses an author who is only in `socialLinks`.
 */
export function twitterHandle(seo: { social?: SocialConfig; socialLinks?: SocialLink[] } | undefined): string | undefined {
  const legacy = seo?.social?.twitter;
  if (legacy) return legacy;
  const link = resolveSocialLinks(seo).find((l) => /\/\/(?:www\.)?(?:twitter|x)\.com\//i.test(socialHref(l)));
  if (!link) return undefined;
  const v = link.value.trim().replace(/^@/, "");
  return v ? `@${v}` : undefined;
}

/** Profile addresses for the `sameAs` markup. */
export function socialUrls(seo: { social?: SocialConfig; socialLinks?: SocialLink[] } | SocialConfig | undefined): string[] {
  // A call that passes `social` itself also works.
  const arg = seo && ("social" in seo || "socialLinks" in seo) ? seo : { social: seo as SocialConfig | undefined };
  return resolveSocialLinks(arg as { social?: SocialConfig; socialLinks?: SocialLink[] }).map(socialHref);
}
