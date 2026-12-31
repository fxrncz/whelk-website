"use client";

import { useEffect, useRef } from "react";
import { islandRequest } from "@/lib/island/request";
import type { Mode } from "@/lib/island/shape";
import { Rise } from "./split";

const STATES: { mode: Mode; name: string; when: string; what: string }[] = [
  { mode: "compact", name: "Rests", when: "Most of the time", what: "A thin strip with the cover, the title and a few moving bars. Around a MacBook camera, no title." },
  { mode: "peek", name: "Announces", when: "A new song starts", what: "Drops down a little to tell you the title and artist, then goes back up." },
  { mode: "expanded", name: "Opens", when: "You hover it", what: "Previous, pause, next, and a bar to jump through the song." },
];
const TAP_MS = 4_000;

/** The three states. Pointing at one makes the island at the top of the page show it. */
export function States() {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = (mode: Mode | null, forMs?: number) => {
    clearTimeout(timer.current);
    islandRequest.set(mode);
    if (forMs) timer.current = setTimeout(() => islandRequest.set(null), forMs);
  };
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      islandRequest.set(null);
    },
    [],
  );
  return (
    <ul className="group/list" onPointerLeave={(e) => e.pointerType === "mouse" && show(null)}>
      {STATES.map(({ mode, name, when, what }) => (
        <li key={mode} className="relative">
          <button
            type="button"
            onPointerEnter={(e) => e.pointerType === "mouse" && show(mode)}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && show(mode)}
            onBlur={() => show(null)}
            onClick={(e) => {
              // Touch has no "leave", so a timer puts the island back.
              const touch = (e.nativeEvent as PointerEvent).pointerType === "touch";
              show(mode, touch ? TAP_MS : undefined);
            }}
            className="group grid w-full cursor-pointer items-center gap-x-6 gap-y-3 py-[clamp(1.1rem,2.8vh,2rem)] text-left transition-opacity duration-500 group-has-[button:hover]/list:not-hover:opacity-35 md:grid-cols-2"
          >
            <span className="text-[clamp(2.25rem,5.5vw,4.75rem)] leading-none font-semibold tracking-[-0.045em]">
              {/* Moves the mask as well, or it would cut the word off. */}
              <span className="inline-block transition-transform duration-700 ease-out-quint group-hover:translate-x-2">
                <Rise>{name}</Rise>
              </span>
            </span>
            <span className="note max-w-sm lg:text-lg lg:leading-snug">
              <span className="block font-medium">{when}</span>
              <span className="text-muted-foreground">{what}</span>
              <span className="sr-only"> Show it on the demo.</span>
            </span>
          </button>
          <div className="rule h-px origin-left bg-black/15" />
        </li>
      ))}
    </ul>
  );
}
