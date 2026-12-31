import type { Mode } from "./shape";

/** Lets the page ask the island at the top of the screen to show one of its states. */
let requested: Mode | null = null;
const listeners = new Set<() => void>();

export const islandRequest = {
  get: () => requested,
  set(mode: Mode | null) {
    if (mode === requested) return;
    requested = mode;
    listeners.forEach((run) => run());
  },
  subscribe(run: () => void) {
    listeners.add(run);
    return () => {
      listeners.delete(run);
    };
  },
};
