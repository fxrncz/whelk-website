"use client";

import { ArrowUpRight, Play, Shell } from "lucide-react";
import { useSyncExternalStore } from "react";
import { nowPlaying } from "@/lib/island/now-playing";
import { coverOf, TRACKS } from "@/lib/island/tracks";
import { cn } from "@/lib/utils";
import styles from "./scenes.module.css";

const LYRICS = ["Rain on the new cement", "We wrote our names in", "By the morning it had set", "And so had we"];

/** What it does around the edges, each acted out by a small scene. All drawn in CSS. */
export function Scenes() {
  const playing = useSyncExternalStore(nowPlaying.subscribe, () => nowPlaying.get()?.index ?? 0, () => 0);
  return (
    <ul className={styles.grid}>
      <Tile className={styles.lock} name="Lyrics when you're away" text="Lock your Mac, or leave your PC for two minutes, while Spotify plays. The words follow along, when they can be found.">
        <div className={styles.lockScreen} aria-hidden>
          <span className={styles.time}>9:41</span>
          <div className={styles.card}>
            <span className={styles.song}>
              <i className={styles.cover} />
              <span>
                <b>{TRACKS[playing].title}</b>
                {TRACKS[playing].artist}
              </span>
            </span>
            <div className={styles.words}>
              <div>
                {[...LYRICS, ...LYRICS].map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Tile>

      <Tile className={styles.camera} name="Fits around the camera" text="On a MacBook with a notch, it widens so nothing hides behind it.">
        <div className={styles.lid} aria-hidden>
          <div className={styles.around}>
            <i className={styles.cover} />
            <Bars />
          </div>
          <i className={styles.lens} />
        </div>
      </Tile>

      <Tile className={styles.colour} name="Takes its colour from the cover" text="Here, the whole page does. Pick one.">
        <div className={styles.covers}>
          {TRACKS.map((track, i) => (
            <button
              key={track.title}
              type="button"
              aria-pressed={playing === i}
              aria-label={`Play ${track.title}`}
              onClick={() => nowPlaying.play(i)}
              style={{ background: coverOf(track) }}
            />
          ))}
        </div>
      </Tile>

      <Tile className={styles.jump} name="Jumps to the source" text="Click the cover or the title to bring up your player.">
        <div className={styles.stage} aria-hidden>
          <div className={styles.window}>
            <span><i /><i /><i /></span>
            <i className={styles.cover} />
          </div>
          <span className={cn(styles.cover, styles.go)}><ArrowUpRight /></span>
        </div>
      </Tile>

      <Tile className={styles.full} name="Leaves fullscreen alone" text="It hides while a game, a video or a presentation has the whole screen.">
        <div className={styles.stage} aria-hidden>
          <div className={styles.screen}>
            <i className={styles.pill} />
            <span className={styles.video}><Play /></span>
          </div>
        </div>
      </Tile>

      <Tile className={styles.menu} name="No extra window" text="Nothing in the Dock or the taskbar. Settings and Quit are behind its small icon.">
        <div className={styles.stage} aria-hidden>
          <div className={styles.menuBar}><span><Shell /></span></div>
          <div className={styles.dropdown}>
            <span>Settings…</span>
            <hr />
            <span>Quit Whelk</span>
          </div>
        </div>
      </Tile>
    </ul>
  );
}

function Tile({ name, text, className, children }: { name: string; text: string; className: string; children: React.ReactNode }) {
  return (
    <li className={cn("scene", styles.tile, className)}>
      <div className={styles.about}>
        <h3>{name}</h3>
        <p>{text}</p>
      </div>
      {children}
    </li>
  );
}

function Bars() {
  return <span className={styles.bars}><i /><i /><i /><i /></span>;
}
