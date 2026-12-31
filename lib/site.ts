/**
 * Everything that changes when the app gets its name or a new release.
 * The page reads all of it from here.
 */
export type Platform = "windows" | "macos";

export const site = {
  /** The app's name. Keep in step with `productName` in the app. */
  name: "Whelk",
  version: "0.1.0",
  /** The subdomain, e.g. "https://name.francisoliver.site". Used for link previews. */
  url: null as string | null,
  portfolio: "https://www.francisoliver.site",
  email: "contact@francisoliver.site",
  /** Direct links to the installers. While null, the page says the app is not out yet. */
  downloads: {
    windows: null,
    macos: null,
  } as Record<Platform, string | null>,
};

export const released = Object.values(site.downloads).some(Boolean);
