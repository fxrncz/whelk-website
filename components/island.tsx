"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { nowPlaying } from "@/lib/island/now-playing";
import { islandRequest } from "@/lib/island/request";
import { Morph, outline } from "@/lib/island/morph";
import { OPEN_WIDTH, shapesFor, STAGE } from "@/lib/island/shape";
import { coverOf, TRACKS } from "@/lib/island/tracks";
import styles from "./island.module.css";

/*
 * The app itself, rebuilt for the page: same shapes, springs and delays as dynamic-island, with a
 * demo player standing in for the real one. It hangs from the top of the window, as it does on a desktop.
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

  // `since` is when `position` was true. Every change to the player replaces the whole object.
  const [player, setPlayer] = useState({ index: 0, playing: true, position: 42_000, since: 0, first: true });
  const [shown, setShown] = useState(42_000);
  const track = TRACKS[player.index];

  const positionOf = useCallback(
    (p: typeof player, now: number) =>
      Math.min(TRACKS[p.index].ms, p.position + (p.playing && p.since ? now - p.since : 0)),
    [],
  );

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
  // It gulps as the record of the intro lands in it.
  const wanted = useRef(shapes.compact);
  useEffect(() => {
    wanted.current = shapes[mode];
  }, [shapes, mode]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    void landing().then((seen) => {
      const { compact } = shapesFor(openWidth());
      if (stopped || !seen || wanted.current.height !== compact.height) return;
      morph.current?.to({ ...compact, width: compact.width + 34, height: compact.height + 13, radius: 20, art: { size: 31, x: 8, y: 8, radius: 9 } });
      timer = setTimeout(() => morph.current?.to(wanted.current), GULP_MS);
    });
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, []);
  useEffect(() => morph.current?.reach(near && !expanded), [near, expanded]);

  // ── Player ─────────────────────────────────────────────────────────────
  const skip = useCallback(
    (step: 1 | -1) => {
      const now = performance.now();
      setPlayer((p) => {
        const restart = step < 0 && positionOf(p, now) > RESTART_MS;
        const index = restart ? p.index : (p.index + step + TRACKS.length) % TRACKS.length;
        return { ...p, index, position: 0, since: now, first: false };
      });
      setShown(0);
      morph.current?.bump();
    },
    [positionOf],
  );
  // The page takes its colours from the song, and can ask for the next one.
  useEffect(() => {
    const { from, to, accent } = TRACKS[player.index];
    nowPlaying.set({ index: player.index, from, to, accent, playing: player.playing });
  }, [player.index, player.playing]);
  useEffect(
    () =>
      nowPlaying.onPlay((index) => {
        if (index === undefined) return skip(1);
        setPlayer({ index, playing: true, position: 0, since: performance.now(), first: false });
        setShown(0);
      }),
    [skip],
  );
  const toggle = () => {
    const now = performance.now();
    setPlayer((p) => ({ ...p, playing: !p.playing, position: positionOf(p, now), since: now }));
  };
  const seek = (position: number) => {
    const since = performance.now();
    setPlayer((p) => ({ ...p, position, since }));
    setShown(position);
  };

  // The song started when the page did.
  useEffect(() => {
    const id = setTimeout(() => setPlayer((p) => ({ ...p, since: performance.now() })));
    return () => clearTimeout(id);
  }, []);
  // On to the next one when it ends.
  useEffect(() => {
    if (!player.playing || !player.since) return;
    const left = TRACKS[player.index].ms - positionOf(player, performance.now());
    const id = setTimeout(() => skip(1), left);
    return () => clearTimeout(id);
  }, [player, positionOf, skip]);
  // The clock only runs while it can be seen.
  useEffect(() => {
    if (!expanded) return;
    const update = () => setShown(positionOf(player, performance.now()));
    const first = setTimeout(update);
    const id = player.playing ? setInterval(update, 500) : undefined;
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [expanded, player, positionOf]);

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
  }, [player.index]);
  useEffect(() => {
    if (!peeking) return;
    const id = setTimeout(() => setPeeking(false), PEEK_MS);
    return () => clearTimeout(id);
  }, [peeking, player.index]);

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
          aria-label="Demo player"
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
            key={player.index}
            className={cn(styles.cover, !player.playing && styles.paused)}
            style={{ background: coverOf(track) }}
          />
        </button>

        <div ref={bars} className={styles.bars} style={REST_BARS} aria-hidden>
          <Equalizer active={player.playing} />
        </div>

        <p className={cn(styles.view, styles.compact, mode === "compact" && styles.on)} style={{ width: shapes.compact.width }} aria-hidden>
          <span key={player.index} className={cn(styles.swap, player.first && styles.first)}><Roll>{track.title}</Roll></span>
        </p>
        <p className={cn(styles.view, styles.peek, mode === "peek" && styles.on)} style={{ width: shapes.peek.width }} aria-hidden>
          <b><Roll>{track.title}</Roll></b>
          <span><Roll after={track.title.length / 2}>{track.artist}</Roll></span>
        </p>

        <div className={cn(styles.view, styles.full, expanded && styles.on)} style={{ width: shapes.expanded.width }} inert={!expanded}>
          <span className={styles.source}>Demo player</span>
          <div className={styles.text} key={player.index}>
            <b>{track.title}</b>
            <span>{track.artist}</span>
          </div>
          <div className={styles.controls}>
            <button type="button" aria-label="Previous" onClick={() => skip(-1)}>
              <Triangles className="rotate-180" />
            </button>
            <button type="button" aria-label={player.playing ? "Pause" : "Play"} onClick={toggle}>
              <span className={cn(styles.toggle, player.playing && styles.playing)}>
                <i />
                <i />
              </span>
            </button>
            <button type="button" aria-label="Next" onClick={() => skip(1)}>
              <Triangles />
            </button>
          </div>
          <div className={styles.timeline}>
            <time>{clock(shown)}</time>
            <div className={styles.bar}>
              <div className={styles.rail}>
                <div style={{ transform: `scaleX(${shown / track.ms})` }} />
              </div>
              <input
                type="range"
                aria-label="Position"
                aria-valuetext={`${clock(shown)} of ${clock(track.ms)}`}
                min={0}
                max={track.ms}
                step={1000}
                value={Math.min(shown, track.ms)}
                onChange={(e) => seek(e.currentTarget.valueAsNumber)}
              />
            </div>
            <time>{clock(track.ms)}</time>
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

const SPEEDS = [0.9, 1.35, 1.1, 1.6];

/** Stepped by a timer, as in the app: a looping CSS animation would keep the GPU busy all the time. */
function Equalizer({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!active || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(root.current?.children ?? []) as HTMLElement[];
    let step = 0;
    const id = setInterval(() => {
      if (document.hidden) return;
      step++;
      items.forEach((bar, i) => {
        const wave = Math.sin(step * SPEEDS[i] * 0.6) * Math.sin(step * 0.23 + i * 1.7);
        bar.style.transform = `scaleY(${(0.6 + 0.4 * wave).toFixed(2)})`;
      });
    }, 100);
    return () => {
      clearInterval(id);
      items.forEach((bar) => (bar.style.transform = ""));
    };
  }, [active]);
  return (
    <div ref={root} className={styles.equalizer}>
      {SPEEDS.map((speed) => (
        <i key={speed} />
      ))}
    </div>
  );
}
