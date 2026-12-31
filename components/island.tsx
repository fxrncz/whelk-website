"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { nowPlaying } from "@/lib/island/now-playing";
import { islandRequest } from "@/lib/island/request";
import { Morph, outline } from "@/lib/island/morph";
import { OPEN_WIDTH, shapesFor, STAGE } from "@/lib/island/shape";
import { BANDS, sound } from "@/lib/island/sound";
import { coverOf, PREVIEW_MS, TRACKS } from "@/lib/island/tracks";
import styles from "./island.module.css";

/*
 * The app itself, rebuilt for the page: same shapes, springs and delays as dynamic-island, with a
 * player of its own instead of Spotify. It hangs from the top of the window, as it does on a desktop.
 */

const ART = 60;
const HOVER_INTENT_MS = 140;
const LEAVE_GRACE_MS = 280;
const PEEK_DELAY_MS = 400;
const PEEK_MS = 3_500;
/** After the record of the intro has landed: long enough to see the closed island come to life. */
const FIRST_PEEK_MS = 1_500;
const GULP_MS = 130;
/** "Previous" restarts the song after this long, as players do. */
const RESTART_MS = 3_000;

const clock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const onResize = (run: () => void) => {
  window.addEventListener("resize", run);
  return () => window.removeEventListener("resize", run);
};
const openWidth = () => Math.max(288, Math.min(OPEN_WIDTH, document.documentElement.clientWidth - 32));

// What the server renders: the closed island, as wide as on a desktop.
const REST = shapesFor(OPEN_WIDTH).compact;
const REST_LEFT = (STAGE.width - REST.width) / 2;
const REST_STYLE = {
  clipPath: outline(REST_LEFT, REST.width, REST.height, REST.radius, REST.ear),
};
const REST_ART = {
  transform: `translate(${REST_LEFT + REST.art.x}px, ${REST.art.y}px) scale(${REST.art.size / ART})`,
  borderRadius: `${(REST.art.radius * ART) / REST.art.size}px`,
};
const REST_BARS = {
  transform: `translate(${REST_LEFT + REST.width - REST.bars.x}px, ${REST.bars.y}px) translateX(-100%)`,
};

/** Resolves once the black of the intro has become the island, with whether that was still to come. */
async function landing() {
  const running = document.querySelector("[data-intro]")?.getAnimations() ?? [];
  if (!running.some((animation) => animation.playState === "running")) return false;
  await Promise.allSettled(running.map((animation) => animation.finished));
  return true;
}

export function Island() {
  const surface = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLButtonElement>(null);
  const bars = useRef<HTMLDivElement>(null);
  const morph = useRef<Morph | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const open = useSyncExternalStore(onResize, openWidth, () => OPEN_WIDTH);
  const shapes = useMemo(() => shapesFor(open), [open]);
  const requested = useSyncExternalStore(islandRequest.subscribe, islandRequest.get, () => null);

  const [near, setNear] = useState(false);
  const [held, setHeld] = useState(false);
  const [peeking, setPeeking] = useState(false);
  const mode = held ? "expanded" : (requested ?? (peeking ? "peek" : "compact"));
  const expanded = mode === "expanded";

  const [{ index, playing, started, first, failed }, setPlayer] = useState({
    index: 0,
    playing: false,
    /** Whether anything has been played yet, and whether this is still the song of the intro. */
    started: false,
    first: true,
    failed: false,
  });
  const [shown, setShown] = useState({ position: 0, length: PREVIEW_MS });
  const track = TRACKS[index];

  // ── Shape ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const m = new Morph(shapesFor(openWidth()).compact, (frame) => {
      if (!surface.current || !art.current || !bars.current) return;
      surface.current.style.clipPath = frame.clipPath;
      art.current.style.transform = `translate(${frame.art.x}px, ${frame.art.y}px) scale(${frame.art.size / ART})`;
      art.current.style.borderRadius = `${(frame.art.radius * ART) / frame.art.size}px`;
      bars.current.style.transform = `translate(${frame.bars.x}px, ${frame.bars.y}px) translateX(-100%)`;
    });
    morph.current = m;
    return () => m.stop();
  }, []);
  useEffect(() => morph.current?.to(shapes[mode]), [shapes, mode]);
  // It gulps as the record of the intro lands in it, or a download.
  const wanted = useRef(shapes.compact);
  useEffect(() => {
    wanted.current = shapes[mode];
  }, [shapes, mode]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const gulp = () => {
      const { compact } = shapesFor(openWidth());
      if (stopped || wanted.current.height !== compact.height) return;
      morph.current?.to({ ...compact, width: compact.width + 34, height: compact.height + 13, radius: 20, art: { size: 31, x: 8, y: 8, radius: 9 } });
      clearTimeout(timer);
      timer = setTimeout(() => morph.current?.to(wanted.current), GULP_MS);
    };
    void landing().then((seen) => seen && gulp());
    const unfollow = islandRequest.onFeed(gulp);
    return () => {
      stopped = true;
      clearTimeout(timer);
      unfollow();
    };
  }, []);
  useEffect(() => morph.current?.reach(near && !expanded), [near, expanded]);

  // ── Player ─────────────────────────────────────────────────────────────
  // Each of these begins with a click, tap or key press: browsers allow no sound without one.
  const start = useCallback((next: number, from?: number) => {
    sound.play(TRACKS[next].preview, from);
    setPlayer((p) => ({ index: next, playing: true, started: true, first: p.first && next === p.index, failed: false }));
    if (from !== undefined) setShown((s) => ({ ...s, position: from }));
  }, []);
  const skip = useCallback(
    (step: 1 | -1) => {
      const { index } = nowPlaying.get();
      const restart = step < 0 && sound.position() > RESTART_MS;
      start(restart ? index : (index + step + TRACKS.length) % TRACKS.length, 0);
      morph.current?.bump();
    },
    [start],
  );
  const toggle = () => (playing ? sound.pause() : start(index));
  const seek = (position: number) => {
    sound.seek(position);
    setShown((s) => ({ ...s, position }));
  };

  // The player follows the sound, which can also be stopped by a headset, a call or a bad connection.
  useEffect(
    () =>
      sound.subscribe((change) => {
        if (change === "ended") skip(1);
        else setPlayer((p) => ({ ...p, playing: change === "playing", failed: change === "failed" }));
      }),
    [skip],
  );
  // The page takes its colours from the song, and can ask for one.
  useEffect(() => nowPlaying.set({ index, playing, started }), [index, playing, started]);
  useEffect(
    () =>
      nowPlaying.onPlay((wanted) => {
        const now = nowPlaying.get();
        if (wanted === undefined) return now.playing ? skip(1) : start(now.index);
        if (wanted !== now.index) start(wanted, 0);
        else if (now.playing) sound.pause();
        else start(wanted);
      }),
    [skip, start],
  );
  // The system's own controls, and with them Whelk, if the visitor has it.
  useEffect(() => {
    if (!started || !("mediaSession" in navigator)) return;
    const { title, artist, cover } = TRACKS[index];
    navigator.mediaSession.metadata = new MediaMetadata({ title, artist, artwork: [{ src: cover, sizes: "400x400" }] });
    navigator.mediaSession.setActionHandler("previoustrack", () => skip(-1));
    navigator.mediaSession.setActionHandler("nexttrack", () => skip(1));
  }, [started, index, skip]);
  // The clock only runs while it can be seen.
  useEffect(() => {
    if (!expanded) return;
    const update = () => setShown({ position: sound.position(), length: sound.duration() });
    const soon = setTimeout(update);
    const id = playing ? setInterval(update, 250) : undefined;
    return () => {
      clearTimeout(soon);
      clearInterval(id);
    };
  }, [expanded, playing, index]);

  // ── States ─────────────────────────────────────────────────────────────
  // A new song is announced, unless the island is already open.
  const announced = useRef(false);
  useEffect(() => {
    let begin: ReturnType<typeof setTimeout>;
    let stopped = false;
    const announce = (delay: number) => {
      if (stopped) return;
      begin = setTimeout(() => {
        announced.current = true;
        setPeeking(true);
      }, delay);
    };
    if (announced.current) announce(PEEK_DELAY_MS);
    else void landing().then(() => announce(FIRST_PEEK_MS));
    return () => {
      stopped = true;
      clearTimeout(begin);
    };
  }, [index]);
  useEffect(() => {
    if (!peeking) return;
    const id = setTimeout(() => setPeeking(false), PEEK_MS);
    return () => clearTimeout(id);
  }, [peeking, index]);

  const hold = (next: boolean, delay = 0) => {
    clearTimeout(hoverTimer.current);
    const apply = () => {
      setHeld(next);
      setPeeking(false);
    };
    if (delay) hoverTimer.current = setTimeout(apply, delay);
    else apply();
  };
  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  // Touch has no "leave": a tap anywhere else closes it. So does Escape.
  useEffect(() => {
    if (!held) return;
    const onDown = (e: PointerEvent) => {
      if (!surface.current?.contains(e.target as Node)) setHeld(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (surface.current?.contains(document.activeElement)) art.current?.focus();
      setHeld(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [held]);

  return (
    <aside aria-label="Live demo" className={styles.frame}>
      <div
        ref={surface}
        className={styles.surface}
        style={{ ...REST_STYLE, "--accent": track.accent } as React.CSSProperties}
        onPointerEnter={(e) => {
          if (e.pointerType === "touch") return;
          setNear(true);
          hold(true, HOVER_INTENT_MS);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "touch") return;
          setNear(false);
          hold(false, LEAVE_GRACE_MS);
        }}
        onPointerDown={() => {
          // Opened by the page: take over before that ends, or the controls would close under the finger.
          if (expanded) hold(true);
        }}
        onClick={() => {
          if (!held) hold(true);
        }}
        onBlur={(e) => {
          if (near || !e.relatedTarget || e.currentTarget.contains(e.relatedTarget)) return;
          hold(false);
        }}
      >
        <button
          ref={art}
          type="button"
          className={styles.art}
          style={REST_ART}
          aria-label="Player"
          aria-expanded={expanded}
          onClick={(e) => {
            // From the keyboard it toggles; a click only opens, because hovering has usually done so already.
            if (e.detail === 0) {
              e.stopPropagation();
              hold(!held);
            }
          }}
        >
          <span
            key={index}
            className={cn(styles.cover, started && !playing && styles.paused)}
            style={{ background: coverOf(track) }}
          />
        </button>

        <div ref={bars} className={styles.bars} style={REST_BARS} aria-hidden>
          <Equalizer />
        </div>

        <p className={cn(styles.view, styles.compact, mode === "compact" && styles.on)} style={{ width: shapes.compact.width }} aria-hidden>
          <span key={index} className={cn(styles.swap, first && styles.first)}><Roll>{track.title}</Roll></span>
        </p>
        <p className={cn(styles.view, styles.peek, mode === "peek" && styles.on)} style={{ width: shapes.peek.width }} aria-hidden>
          <b><Roll>{track.title}</Roll></b>
          <span><Roll after={track.title.length / 2}>{track.artist}</Roll></span>
        </p>

        <div className={cn(styles.view, styles.full, expanded && styles.on)} style={{ width: shapes.expanded.width }} inert={!expanded}>
          <p className={styles.source}>
            {failed ? (
              <span role="status">That didn&apos;t load. Press play to try again.</span>
            ) : (
              <>
                Preview.{" "}
                <a href={track.store.url} target="_blank" rel="noopener">
                  Full song on {track.store.name}
                </a>
              </>
            )}
          </p>
          <div className={styles.text} key={index}>
            <b>{track.title}</b>
            <span>{track.artist}</span>
          </div>
          <div className={styles.controls}>
            <button type="button" aria-label="Previous" onClick={() => skip(-1)}>
              <Triangles className="rotate-180" />
            </button>
            <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle}>
              <span className={cn(styles.toggle, playing && styles.playing)}>
                <i />
                <i />
              </span>
            </button>
            <button type="button" aria-label="Next" onClick={() => skip(1)}>
              <Triangles />
            </button>
          </div>
          <div className={styles.timeline}>
            <time>{clock(shown.position)}</time>
            <div className={styles.bar}>
              <div className={styles.rail}>
                <div style={{ transform: `scaleX(${Math.min(1, shown.position / shown.length)})` }} />
              </div>
              <input
                type="range"
                aria-label="Position"
                aria-valuetext={`${clock(shown.position)} of ${clock(shown.length)}`}
                min={0}
                max={shown.length}
                step={1000}
                value={Math.min(shown.position, shown.length)}
                onChange={(e) => seek(e.currentTarget.valueAsNumber)}
              />
            </div>
            <time>{clock(shown.length)}</time>
          </div>
        </div>
      </div>
    </aside>
  );
}

/** Text whose letters roll in one after the other. Only for text that is hidden from screen readers. */
function Roll({ children, after = 0 }: { children: string; after?: number }) {
  return Array.from(children, (letter, i) => (
    <i key={i} className={styles.letter} style={{ "--i": i + after } as React.CSSProperties}>
      {letter}
    </i>
  ));
}

function Triangles({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12.5 6.6v10.8L20.5 12zM4.5 6.6v10.8L12.5 12z" />
    </svg>
  );
}

const BARS = 4;

/** What is heard, from low to high. */
function Equalizer() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(root.current?.children ?? []) as HTMLElement[];
    const each = BANDS / BARS;
    return sound.follow(({ bands }) =>
      items.forEach((bar, i) => {
        const level = bands.subarray(i * each, (i + 1) * each).reduce((sum, band) => sum + band / each, 0);
        bar.style.transform = level ? `scaleY(${(0.25 + 0.75 * level).toFixed(3)})` : "";
      }),
    );
  }, []);
  return (
    <div ref={root} className={styles.equalizer}>
      {Array.from({ length: BARS }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}
