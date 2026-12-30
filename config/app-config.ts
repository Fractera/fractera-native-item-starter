import { readFileSync } from "fs";
import { join } from "path";
import { cache } from "react";
import { AppConfig, DEFAULT_APP_CONFIG } from "./app-config.defaults";
import { appConfigSchema } from "./app-config.schema";
import { validateConfig } from "./config-validate";
import { projectSettingsPatch } from "@/lib/project-settings";
import { ownSiteUrl } from "@/lib/own-site";

// Server-only loader for the live site config. The element's own file is APP-CONFIG/app-config.json in the project working directory.
// The config is read fresh per request (React cache() reads it once within one render), so a save shows up on the next page load:
// no rebuild, no NEXT_PUBLIC bake-in.
//
// Never import this from a client component (it uses fs). Client code receives config values as props from a server component.
// The pure types and defaults live in app-config.defaults.ts, which is safe for the client.

const CONFIG_PATH =
  process.env.APP_CONFIG_PATH ?? join(process.cwd(), "APP-CONFIG", "app-config.json");

// Recursively merge a partial on-disk object over the code defaults so a missing or stale
// key never breaks rendering (the file is allowed to hold only the keys the owner changed).
function deepMerge<T>(base: T, over: unknown): T {
  if (over === null || over === undefined) return base;
  if (typeof base !== "object" || Array.isArray(base) || typeof over !== "object") {
    return over as T;
  }
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(over as Record<string, unknown>)) {
    out[k] = k in out ? deepMerge((base as Record<string, unknown>)[k], v) : v;
  }
  return out as T;
}

// 🔒 This module only reads the config and never writes it.
// A writer of this file must take a patch, not a whole config, read the disk at the moment of writing and rename a temporary file into place.
// Then a save cannot overwrite a branch that it never sent.
//
// A missing file is not a problem to fix: the owner has not saved settings yet, and the app serves the defaults from the code.
// ✗ Do not create the file on read: code defaults would become "the owner's saved settings" the moment anyone renders a page.

// Keep fields that feed `new URL(...)` valid so a blank value can never 500 a render.
function normalize(cfg: AppConfig): AppConfig {
  const isUrl = (v: unknown): v is string => typeof v === "string" && /^https?:\/\//.test(v);
  if (!isUrl(cfg.url)) cfg.url = DEFAULT_APP_CONFIG.url;
  if (cfg.seo.canonicalBase !== undefined && !isUrl(cfg.seo.canonicalBase)) {
    cfg.seo.canonicalBase = cfg.url;
  }
  if (!cfg.lang) cfg.lang = DEFAULT_APP_CONFIG.lang;

  // The currency is free text, and `Intl.NumberFormat` throws on a code that is not ISO-4217: the word "dollars" would break every page
  // with a price. As with the address above, an unusable value is replaced by a working one before the render.
  const cur = cfg.commerce?.currency;
  if (typeof cur !== "string" || !/^[A-Za-z]{3}$/.test(cur)) {
    cfg.commerce = { ...cfg.commerce, currency: DEFAULT_APP_CONFIG.commerce.currency };
  } else {
    cfg.commerce = { ...cfg.commerce, currency: cur.toUpperCase() };
  }
  return cfg;
}

// The order matters. `deepMerge` gives a full object (the file holds only the changed keys). `validateConfig` replaces each value of a wrong type
// with its default, key by key. `normalize` then fixes the fields that `new URL` and `Intl.NumberFormat` need.
// The `i18n` branch is not in the type: `loose` in the schema keeps it, as any unknown key, since the writer of the file may be newer than the slot.
export const getAppConfig = cache((): AppConfig => {
  try {
    // The owner's choices come from the latest copy of the "Project settings" element. With no copy, the element's own file is the seed.
    const own = projectSettingsPatch("app") ?? JSON.parse(readFileSync(CONFIG_PATH, "utf8"));
    const merged = deepMerge(DEFAULT_APP_CONFIG, own);
    const cfg = normalize(validateConfig(appConfigSchema, merged, DEFAULT_APP_CONFIG, "APP-CONFIG"));
    // The main address that the node gave this element wins over the project's `url`: canonical, sitemap, og.
    const mainAddress = ownSiteUrl();
    return mainAddress ? { ...cfg, url: mainAddress, seo: { ...cfg.seo, canonicalBase: mainAddress } } : cfg;
  } catch {
    return DEFAULT_APP_CONFIG;
  }
});

export function getConfigPath(): string {
  return CONFIG_PATH;
}

// A project setting can also have an English value under `i18n.<path>.en`. `englishValue` takes it first.

type Cells = Record<string, Record<string, string>>;

/** A text of the project's settings in English. The settings may be written in another language: then their English cell is taken. */
export function englishValue(path: string): string {
  const cfg = getAppConfig() as AppConfig & { i18n?: Cells };
  const cell = cfg.i18n?.[path]?.en;
  if (typeof cell === "string" && cell.trim()) return cell;
  const base = path.split(".").reduce<unknown>((at, key) => (at && typeof at === "object" ? (at as Record<string, unknown>)[key] : undefined), cfg);
  return typeof base === "string" ? base : "";
}
