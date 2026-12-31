import { TRACKS } from "./tracks";

/** What the player is playing, for the parts of the page that follow it. */
export interface NowPlaying {
  index: number;
  playing: boolean;
  /** Whether anything has been played yet. */
  started: boolean;
}

/** What the server renders, and what is there until the first click. */
const START: NowPlaying = { index: 0, playing: false, started: false };
let current = START;
const listeners = new Set<(now: NowPlaying) => void>();
/** The player. Takes the number of a song, or nothing to go on. */
const players = new Set<(index?: number) => void>();

const add = <T>(set: Set<T>, item: T) => {
  set.add(item);
  return () => {
    set.delete(item);
  };
};

export const nowPlaying = {
  get: () => current,
  atStart: () => START,
  set(now: NowPlaying) {
    current = now;
    // The whole page is painted with these; see `tone-*` in globals.css.
    const { style } = document.documentElement;
    const { from, to, accent } = TRACKS[now.index];
    style.setProperty("--song-from", from);
    style.setProperty("--song-to", to);
    style.setProperty("--song-accent", accent);
    listeners.forEach((run) => run(now));
  },
  subscribe: (run: (now: NowPlaying) => void) => add(listeners, run),
  /** A song by its number, which pauses it if it is playing. Without one: play, or the next if it already does. */
  play: (index?: number) => players.forEach((run) => run(index)),
  onPlay: (run: (index?: number) => void) => add(players, run),
};
