// The data shape of `APP-CONFIG/app-config.json`. It is apart from `app-config.defaults.ts`: client code imports that file,
// and `zod` would go into the browser bundle of every page. Only the server and the schema generation script need it.
// 🔒 The objects are `loose`: the writer of the file may be newer than this app, and a strict object would silently drop the owner's field.
// 🔒 The last line, `__appConfigSchemaMatchesType`, checks the schema against the type: if they differ, the build fails.

import { z } from "zod";
import type { AppConfig } from "./app-config.defaults";

const socialSchema = z.looseObject({
  twitter: z.string().optional(),
  github: z.string().optional(),
  linkedin: z.string().optional(),
  facebook: z.string().optional(),
});

// An open list of networks. The address rule is stored with the value, so a new network is added as a record, without a code change.
const socialLinkSchema = z.looseObject({
  id: z.string(),
  name: z.string(),
  urlTemplate: z.string(),
  value: z.string(),
  icon: z.string().optional(),
});

const imageSlot = z.string().nullable();

export const appConfigSchema = z.looseObject({
  name: z.string(),
  short_name: z.string(),
  description: z.string(),
  /** Empty before the deploy: the address is a fact of the server, the author of the starter cannot know it. */
  url: z.string(),
  manifest: z.string(),
  mailSupport: z.string(),
  lang: z.string(),

  images: z.looseObject({
    ogImage: imageSlot,
    "loading-dark": imageSlot,
    "loading-light": imageSlot,
    "notFound-dark": imageSlot,
    "notFound-light": imageSlot,
    "error500-dark": imageSlot,
    "error500-light": imageSlot,
    "homePage-dark": imageSlot,
    "homePage-light": imageSlot,
  }),
  logo: z.string().nullable(),
  // A square mark for the tab icon and the app icons, used when the logo is wide or dark.
  iconMark: z.string().nullable().optional(),

  icons: z.looseObject({
    faviconAny: z.string().optional(),
    icon32: z.string().optional(),
    icon48: z.string().optional(),
    icon192: z.string().optional(),
    icon512: z.string().optional(),
    icon512Maskable: z.string().optional(),
    appleTouch: z.string().optional(),
  }),
  /** A ready-cut set of icons. It replaces `icons` as a whole. */
  iconSet: z
    .looseObject({ id: z.string(), files: z.record(z.string(), z.string()) })
    .nullable(),

  pwa: z.looseObject({
    themeColor: z.string(),
    backgroundColor: z.string(),
    startUrl: z.string(),
    display: z.enum(["fullscreen", "standalone", "minimal-ui", "browser"]),
    scope: z.string().optional(),
    orientation: z.enum(["any", "portrait-primary", "landscape-primary"]).optional(),
  }),
  themeColors: z.looseObject({ light: z.string(), dark: z.string() }),

  seo: z.looseObject({
    indexing: z.enum(["allow", "disallow"]),
    titleTemplate: z.string().optional(),
    robotsIndex: z.boolean(),
    robotsFollow: z.boolean(),
    keywords: z.string().optional(),
    canonicalBase: z.string().optional(),
    sitemapUrl: z.string().optional(),
    disallowPaths: z.array(z.string()).optional(),
    locales: z.array(z.string()).optional(),
    defaultLocale: z.string().optional(),
    googleVerification: z.string().optional(),
    yandexVerification: z.string().optional(),
    social: socialSchema,
    socialLinks: z.array(socialLinkSchema).optional(),
  }),

  og: z.looseObject({
    type: z.enum(["website", "article", "blog", "product", "documentation", "profile", "video.other"]),
    locale: z.string().optional(),
    siteName: z.string().optional(),
    imageWidth: z.number(),
    imageHeight: z.number(),
  }),

  author: z.looseObject({
    name: z.string(),
    email: z.string().optional(),
    twitter: z.string().optional(),
    linkedin: z.string().optional(),
    facebook: z.string().optional(),
    url: z.string().optional(),
    jobTitle: z.string().optional(),
    bio: z.string().optional(),
    image: z.string().optional(),
  }),
  analytics: z.looseObject({
    googleAnalyticsId: z.string().optional(),
    enabled: z.boolean(),
  }),
  jsonLd: z.looseObject({
    website: z.boolean(),
    organization: z.boolean(),
    localBusiness: z.boolean(),
  }),
  geo: z.looseObject({
    address: z.string().optional(),
    city: z.string().optional(),
    country: z.string().optional(),
    postalCode: z.string().optional(),
    phone: z.string().optional(),
    latitude: z.string().optional(),
    longitude: z.string().optional(),
    hours: z.string().optional(),
  }),
  /** The shop currency, ISO-4217. The reader's `normalize()` replaces an unusable code. */
  commerce: z.looseObject({ currency: z.string() }),
  timezone: z.string(),
});

export const __appConfigSchemaMatchesType: z.infer<typeof appConfigSchema> extends AppConfig
  ? true
  : never = true;
