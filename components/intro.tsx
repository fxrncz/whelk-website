import { preload } from "react-dom";
import { coverOf, TRACKS } from "@/lib/island/tracks";
import styles from "./intro.module.css";

/**
 * What a visit opens with. The song's record spins up on black; the black draws up into the island,
 * and takes the record with it, which becomes the cover there. CSS only, so it starts with the first
 * paint instead of waiting for JavaScript. The island picks it up from `data-intro`.
 */
export function Intro() {
  preload(TRACKS[0].cover, { as: "image", fetchPriority: "high" });
  return (
    <div aria-hidden>
      <div data-intro className={styles.black}>
        <div className={styles.glow} />
      </div>
      <div data-flight className={styles.flight}>
        <div className={styles.record} style={{ background: coverOf(TRACKS[0]) }}>
          <div className={styles.grooves} />
        </div>
      </div>
    </div>
  );
}

/** A wave of light from the island, as the record lands in it. */
export function Ripple() {
  return (
    <div aria-hidden className={styles.ripples}>
      <i />
      <i />
    </div>
  );
}

/** Bursts out of the island, letter by letter, to where it is read. */
export function Burst({ children }: { children: string }) {
  const letters = Array.from(children);
  return (
    <>
      <span className="sr-only">{children}</span>
      <span aria-hidden data-dance className={styles.burst}>
        {children.split(" ").map((word, w, words) => {
          const before = words.slice(0, w).join(" ").length + (w ? 1 : 0);
          return (
            <span key={w} className={styles.word}>
              {Array.from(word, (letter, i) => (
                <i key={i} style={{ "--from": (letters.length - 1) / 2 - before - i } as React.CSSProperties}>
                  {letter}
                </i>
              ))}
              {w < words.length - 1 ? " " : null}
            </span>
          );
        })}
      </span>
    </>
  );
}
