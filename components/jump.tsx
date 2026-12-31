"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { coverOf, TRACKS } from "@/lib/island/tracks";
import { cn } from "@/lib/utils";
import styles from "./scenes.module.css";

/** The covers of all songs on top of each other, so that one can fade into the next. */
export function Cover({ index, className, children }: { index: number; className?: string; children?: React.ReactNode }) {
  return (
    <span className={cn(styles.cover, className)}>
      {TRACKS.map((track, i) => (
        <i key={track.title} data-current={index === i || undefined} style={{ background: coverOf(track) }} />
      ))}
      {children}
    </span>
  );
}

const SPRING = "cubic-bezier(0.3, 1.35, 0.5, 1)";

/** A new song: the player's window folds into the small cover, and jumps out again with the new one. */
export function Jump({ index }: { index: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const shown = useRef(index);

  useEffect(() => {
    if (shown.current === index) return;
    shown.current = index;
    const root = stage.current;
    // Not on screen, or still closed: the scene opens by itself when it gets there.
    if (!root?.closest("[data-on]") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const act = (part: string, frames: Keyframe[], duration: number) => {
      const element = root.querySelector(`[data-part=${part}]`);
      if (!element) return;
      // Goes on from wherever it is, also when songs are skipped quickly.
      const { transform, opacity } = getComputedStyle(element);
      element.getAnimations().forEach((animation) => animation instanceof CSSTransition || animation.cancel());
      element.animate([{ transform, opacity, easing: frames[0].easing }, ...frames.slice(1)], duration);
    };
    act("window", [
      { easing: "cubic-bezier(0.6, 0, 0.8, 0.3)" },
      { offset: 0.28, transform: "scale(0.2)", opacity: 1 },
      { offset: 0.32, transform: "scale(0.16)", opacity: 0 },
      { offset: 0.42, transform: "scale(0.16)", opacity: 0, easing: SPRING },
      { offset: 0.5, opacity: 1 },
      { transform: "none", opacity: 1 },
    ], 1150);
    act("app", [
      { easing: "ease-in" },
      { offset: 0.34, transform: "scale(0.84)", easing: SPRING },
      { transform: "none" },
    ], 1050);
    act("arrow", [
      { easing: "cubic-bezier(0.6, 0, 0.9, 0.4)" },
      { offset: 0.4, transform: "translate(3.6rem, -3.6rem)", opacity: 1 },
      { offset: 0.401, transform: "translate(-3.6rem, 3.6rem)", opacity: 1, easing: SPRING },
      { transform: "none", opacity: 1 },
    ], 1050);
  }, [index]);

  return (
    <div ref={stage} className={styles.stage} aria-hidden>
      <div className={styles.window} data-part="window">
        <span><i /><i /><i /></span>
        <Cover index={index} />
      </div>
      <div className={styles.go} data-part="app">
        <Cover index={index}><ArrowUpRight data-part="arrow" /></Cover>
      </div>
    </div>
  );
}
