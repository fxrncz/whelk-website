/** What the demo player is playing, for the parts of the page that follow it. */
export interface NowPlaying {
  index: number;
  /** The two colours of the cover, and the one the island takes from it. */
  from: string;
  to: string;
  accent: string;
  playing: boolean;
}

let current: NowPlaying | null = null;
const listeners = new Set<(now: NowPlaying) => void>();
/** The player. Takes the number of a song, or nothing for the next one. */
const players = new Set<(index?: number) => void>();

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
    // The whole page is painted with these; see `tone-*` in globals.css.
    const { style } = document.documentElement;
    style.setProperty("--song-from", now.from);
    style.setProperty("--song-to", now.to);
    style.setProperty("--song-accent", now.accent);
    listeners.forEach((run) => run(now));
  },
  subscribe: (run: (now: NowPlaying) => void) => add(listeners, run),
  play: (index?: number) => players.forEach((run) => run(index)),
  onPlay: (run: (index?: number) => void) => add(players, run),
};
