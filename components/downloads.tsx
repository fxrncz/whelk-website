"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { site, type Platform } from "@/lib/site";

const PLATFORMS: { id: Platform; name: string; note: string }[] = [
  { id: "macos", name: "macOS", note: "Spotify, browsers and other media apps" },
  { id: "windows", name: "Windows", note: "Any app that uses Windows media controls" },
];

function detect(): Platform | null {
  const ua = navigator.userAgent;
  if (/Windows/.test(ua)) return "windows";
  // An iPad also calls itself a Mac, but has a touch screen.
  if (/Macintosh/.test(ua) && navigator.maxTouchPoints < 2) return "macos";
  return null;
}
const never = () => () => {};

export function Downloads() {
  const yours = useSyncExternalStore(never, detect, () => null);
  return (
    <ul className="border-b border-white/20">
      {PLATFORMS.map(({ id, name, note }) => {
        const href = site.downloads[id] && site.pages[id];
        const row = (
          <>
            <span className="text-[clamp(2.5rem,9vw,7.5rem)] leading-none font-semibold tracking-[-0.05em] transition-transform duration-700 ease-out-expo group-hover:translate-x-2">
              {name}
            </span>
            <span className="note mb-[0.4em] text-right text-white/60">
              <span className="block text-white">
                {href ? "Download and install" : "Not out yet"}
                {yours === id ? " (your system)" : ""}
              </span>
              <span className="hidden sm:block">{note}</span>
            </span>
          </>
        );
        const layout = "flex items-end justify-between gap-6 py-[clamp(1.25rem,4vh,2.5rem)]";
        return (
          <li key={id} className="border-t border-white/20">
            {href ? (
              <Link href={href} className={`group ${layout}`}>{row}</Link>
            ) : (
              <div className={layout}>{row}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
