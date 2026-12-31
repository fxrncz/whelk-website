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
  /** The installers, in `public/downloads`. While null, the page says the app is not out yet. */
  downloads: {
    windows: "/downloads/Whelk_0.1.0_x64-setup.exe",
    macos: "/downloads/Whelk_0.1.0_aarch64.dmg",
  } as Record<Platform, string | null>,
  /** Pages with the instructions, one per system. The button on each goes straight to the file. */
  pages: { windows: "/download/windows", macos: "/download/mac" } as Record<Platform, string>,
};

export const released = Object.values(site.downloads).every(Boolean);
