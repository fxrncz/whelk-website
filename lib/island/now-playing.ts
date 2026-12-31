/** What the demo player is playing, for the parts of the page that follow it. */
export interface NowPlaying {
  /** The two colours of the cover, and the one the island takes from it. */
  from: string;
  to: string;
  accent: string;
  playing: boolean;
}

let current: NowPlaying | null = null;
const listeners = new Set<(now: NowPlaying) => void>();
const skippers = new Set<() => void>();

const add = <T>(set: Set<T>, item: T) => {
  set.add(item);
  return () => {
    set.delete(item);
  };
};

export const nowPlaying = {
  get: () => current,
  set(now: NowPlaying) {
    current = now;
    listeners.forEach((run) => run(now));
  },
  subscribe: (run: (now: NowPlaying) => void) => add(listeners, run),
  /** Asks the player for the next song. */
  skip: () => skippers.forEach((run) => run()),
  onSkip: (run: () => void) => add(skippers, run),
};
