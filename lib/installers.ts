import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { site, type Platform } from "./site";

export interface Installer {
  href: string;
  name: string;
  size: string;
  sha256: string;
}

/** Reads the installers themselves, so that the page cannot say something else than what they are. Only for next.config.ts. */
export function readInstallers() {
  const read = (href: string | null): Installer | null => {
    if (!href) return null;
    const data = readFileSync(join(process.cwd(), "public", href));
    return {
      href,
      name: href.split("/").pop()!,
      size: `${(data.length / 1e6).toFixed(1)} MB`,
      sha256: createHash("sha256").update(data).digest("hex"),
    };
  };
  const { macos, windows } = site.downloads;
  return { macos: read(macos), windows: read(windows) } satisfies Record<Platform, Installer | null>;
}
