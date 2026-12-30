import "server-only";
import { getAppConfig } from "@/config/app-config";
import { DEFAULT_APP_CONFIG, type RegularImageType } from "@/config/app-config.defaults";

// The one door to the `images.*` slots of the settings, for the pictures of the stub pages. A setting that no page reads is worse than none.
// The theme is switched by the `.dark` class on `<html>`, so each slot is a pair: the Fractera mark is white on black, a black square on light.
// 🔒 The light picture is the default and the dark one goes under `dark:`. An inline theme script sets `.dark`.
// With JavaScript off the class never appears and the page stays light: a dark default would be a black box on a white page.

/** The slots that have a dark and a light variant. */
export type ImageSlot = "loading" | "notFound" | "error500" | "homePage";

export type ImagePair = { light: string | null; dark: string | null };

function slotValue(cfg: ReturnType<typeof getAppConfig>, key: RegularImageType): string | null {
  const value = cfg.images?.[key];
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

/**
 * The pair of pictures of a slot: one for the light theme, one for the dark theme.
 * An empty slot is returned as `null`, not filled with the other variant: a slot that the owner cleared stays empty.
 * The caller draws it as no picture, not as a hole in the layout.
 */
export function configImagePair(slot: ImageSlot): ImagePair {
  const cfg = getAppConfig();
  return {
    light: slotValue(cfg, `${slot}-light` as RegularImageType),
    dark: slotValue(cfg, `${slot}-dark` as RegularImageType),
  };
}

/**
 * One variant of a slot, for places that cannot choose by theme: `app/global-error.tsx`.
 * Next replaces the whole root layout with it, so global CSS is not guaranteed there, and neither `dark:` nor any class works.
 * The page has inline styles on white, so it needs one light picture.
 */
export function configImageSingle(slot: ImageSlot, tone: "light" | "dark" = "light"): string | null {
  const pair = configImagePair(slot);
  return pair[tone] ?? pair[tone === "light" ? "dark" : "light"];
}

/**
 * The default of a slot: what a project that is not set up yet shows.
 * The door `/api/config-image/[slot]` needs it: it must answer with a picture even when the settings file cannot be read,
 * or the error page itself gets a broken image.
 */
export function defaultSlotImage(slot: ImageSlot, tone: "light" | "dark"): string | null {
  return DEFAULT_APP_CONFIG.images[`${slot}-${tone}` as RegularImageType] ?? null;
}
